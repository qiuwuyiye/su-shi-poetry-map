#!/usr/bin/env python3
"""Infer conservative map locations from explicit place names in poem titles."""

from __future__ import annotations

import json
import re
import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "corpus.db"

# Keep aliases conservative: every match should be usable as evidence on its own.
# Coordinates are modern city/mountain centres, not claimed writing locations.
PLACES = [
    ("changan", "长安", "陕西西安", 34.3416, 108.9398, ["长安"]),
    ("luoyang", "洛阳", "河南洛阳", 34.6197, 112.4540, ["洛阳", "洛城"]),
    ("kaifeng", "汴京", "河南开封", 34.7973, 114.3076, ["汴京", "汴梁", "开封", "汴州"]),
    ("nanjing", "金陵", "江苏南京", 32.0603, 118.7969, ["金陵", "建康", "建业", "江宁", "石头城"]),
    ("hangzhou", "杭州", "浙江杭州", 30.2741, 120.1551, ["杭州", "临安", "钱塘", "武林"]),
    ("suzhou", "姑苏", "江苏苏州", 31.2989, 120.5853, ["姑苏", "苏州", "吴郡"]),
    ("yangzhou", "扬州", "江苏扬州", 32.3942, 119.4129, ["扬州", "广陵", "维扬"]),
    ("zhenjiang", "润州", "江苏镇江", 32.1878, 119.4250, ["润州", "镇江", "京口"]),
    ("changzhou", "常州", "江苏常州", 31.8107, 119.9741, ["常州", "毗陵"]),
    ("xuzhou", "徐州", "江苏徐州", 34.2044, 117.2858, ["徐州", "彭城"]),
    ("chuzhou", "滁州", "安徽滁州", 32.3018, 118.3162, ["滁州", "琅琊山"]),
    ("xuanzhou", "宣州", "安徽宣城", 30.9407, 118.7588, ["宣州", "宣城", "敬亭山"]),
    ("chizhou", "池州", "安徽池州", 30.6648, 117.4916, ["池州", "秋浦"]),
    ("huangshan", "黄山", "安徽黄山", 30.1335, 118.1675, ["黄山", "歙州", "新安江"]),
    ("shaoxing", "越州", "浙江绍兴", 30.0303, 120.5802, ["越州", "会稽", "绍兴", "山阴"]),
    ("ningbo", "明州", "浙江宁波", 29.8683, 121.5440, ["明州", "宁波", "四明"]),
    ("jinhua", "婺州", "浙江金华", 29.0791, 119.6474, ["婺州", "金华"]),
    ("wenzhou", "温州", "浙江温州", 27.9949, 120.6994, ["温州", "永嘉"]),
    ("taizhou_zj", "台州", "浙江台州", 28.6564, 121.4208, ["台州", "天台山"]),
    ("fuzhou", "福州", "福建福州", 26.0745, 119.2965, ["福州", "闽州"]),
    ("quanzhou", "泉州", "福建泉州", 24.8741, 118.6757, ["泉州", "刺桐"]),
    ("zhangzhou", "漳州", "福建漳州", 24.5130, 117.6471, ["漳州"]),
    ("guangzhou", "广州", "广东广州", 23.1291, 113.2644, ["广州", "番禺", "南海郡"]),
    ("huizhou", "惠州", "广东惠州", 23.1115, 114.4162, ["惠州", "惠阳"]),
    ("shaoguan", "韶州", "广东韶关", 24.8104, 113.5972, ["韶州", "韶关"]),
    ("danzhou", "儋州", "海南儋州", 19.5211, 109.5808, ["儋州", "儋耳"]),
    ("chengdu", "成都", "四川成都", 30.5728, 104.0668, ["成都", "锦城", "锦官城", "益州"]),
    ("meishan", "眉州", "四川眉山", 30.0754, 103.8485, ["眉州", "眉山"]),
    ("kuizhou", "夔州", "重庆奉节", 31.0185, 109.4630, ["夔州", "白帝城", "奉节"]),
    ("chongqing", "渝州", "重庆", 29.5630, 106.5516, ["渝州", "重庆"]),
    ("hanzhong", "汉中", "陕西汉中", 33.0676, 107.0238, ["汉中", "梁州"]),
    ("xianyang", "咸阳", "陕西咸阳", 34.3296, 108.7089, ["咸阳"]),
    ("baoji", "陈仓", "陕西宝鸡", 34.3619, 107.2373, ["陈仓", "宝鸡"]),
    ("huashan", "华山", "陕西华阴", 34.4821, 110.0842, ["华山", "太华山"]),
    ("tongguan", "潼关", "陕西潼关", 34.5445, 110.2461, ["潼关"]),
    ("taiyuan", "并州", "山西太原", 37.8706, 112.5489, ["并州", "太原", "晋阳"]),
    ("datong", "云中", "山西大同", 40.0768, 113.3001, ["云中", "大同", "平城"]),
    ("linfen", "平阳", "山西临汾", 36.0880, 111.5190, ["临汾"]),
    ("yuncheng", "河中", "山西运城", 35.0263, 111.0073, ["河中", "蒲州", "运城"]),
    ("beijing", "燕京", "北京", 39.9042, 116.4074, ["燕京", "幽州", "蓟门"]),
    ("baoding", "易州", "河北保定", 38.8739, 115.4646, ["易州", "保定"]),
    ("handan", "邯郸", "河北邯郸", 36.6256, 114.5391, ["邯郸"]),
    ("zhengding", "真定", "河北正定", 38.1464, 114.5709, ["真定", "常山"]),
    ("cangzhou", "沧州", "河北沧州", 38.3045, 116.8388, ["沧州"]),
    ("jinan", "济南", "山东济南", 36.6512, 117.1201, ["济南", "齐州", "历下"]),
    ("qingzhou", "青州", "山东青州", 36.6846, 118.4796, ["青州"]),
    ("mizhou", "密州", "山东诸城", 35.9957, 119.4101, ["密州", "诸城"]),
    ("dengzhou", "登州", "山东蓬莱", 37.8107, 120.7588, ["登州", "蓬莱"]),
    ("qufu", "曲阜", "山东曲阜", 35.5808, 116.9865, ["曲阜", "鲁郡"]),
    ("taishan", "泰山", "山东泰安", 36.2550, 117.1000, ["泰山", "岱宗", "岱岳"]),
    ("nanyang", "南阳", "河南南阳", 32.9907, 112.5283, ["南阳", "卧龙冈"]),
    ("ruzhou", "汝州", "河南汝州", 34.1672, 112.8440, ["汝州", "临汝"]),
    ("yingzhou", "颍州", "安徽阜阳", 32.8901, 115.8142, ["颍州", "颍上"]),
    ("huangzhou", "黄州", "湖北黄冈", 30.4537, 114.8724, ["黄州", "黄冈", "赤鼻矶"]),
    ("wuchang", "武昌", "湖北武汉", 30.5465, 114.3414, ["武昌", "鄂州", "江夏"]),
    ("xiangyang", "襄阳", "湖北襄阳", 32.0089, 112.1224, ["襄阳", "襄州"]),
    ("jingzhou", "荆州", "湖北荆州", 30.3348, 112.2407, ["荆州", "江陵"]),
    ("yichang", "夷陵", "湖北宜昌", 30.6919, 111.2865, ["夷陵", "宜昌"]),
    ("yueyang", "岳州", "湖南岳阳", 29.3571, 113.1292, ["岳州", "岳阳", "洞庭湖"]),
    ("changsha", "长沙", "湖南长沙", 28.2282, 112.9388, ["长沙", "潭州"]),
    ("hengyang", "衡州", "湖南衡阳", 26.8932, 112.5719, ["衡州", "衡阳", "衡山"]),
    ("yongzhou", "永州", "湖南永州", 26.4203, 111.6134, ["永州", "零陵"]),
    ("nanchang", "洪州", "江西南昌", 28.6829, 115.8582, ["洪州", "南昌", "豫章"]),
    ("jiujiang", "江州", "江西九江", 29.7051, 116.0019, ["江州", "九江", "浔阳", "庐山"]),
    ("shangrao", "饶州", "江西上饶", 28.4549, 117.9434, ["饶州", "上饶"]),
    ("ganzhou", "虔州", "江西赣州", 25.8311, 114.9350, ["虔州", "赣州"]),
    ("guilin", "桂州", "广西桂林", 25.2742, 110.2991, ["桂州", "桂林"]),
    ("wuzhou", "梧州", "广西梧州", 23.4769, 111.2791, ["梧州", "苍梧"]),
    ("lanzhou", "兰州", "甘肃兰州", 36.0611, 103.8343, ["兰州"]),
    ("wuwei", "凉州", "甘肃武威", 37.9283, 102.6378, ["凉州", "武威"]),
    ("zhangye", "甘州", "甘肃张掖", 38.9259, 100.4498, ["甘州", "张掖"]),
    ("jiuquan", "肃州", "甘肃酒泉", 39.7326, 98.4943, ["肃州", "酒泉"]),
    ("dunhuang", "敦煌", "甘肃敦煌", 40.1421, 94.6619, ["敦煌", "沙州"]),
    ("yumen", "玉门关", "甘肃敦煌", 40.3536, 93.8641, ["玉门关"]),
    ("yangguan", "阳关", "甘肃敦煌", 39.9263, 94.0597, ["阳关"]),
    ("xining", "西宁", "青海西宁", 36.6171, 101.7782, ["西宁", "鄯州"]),
    ("tianshan", "天山", "新疆天山", 43.5000, 87.0000, ["天山"]),
    ("luntai", "轮台", "新疆轮台", 41.7776, 84.2515, ["轮台"]),
]

# Extra cities absent from the original 78-place seed.  These are deliberately
# conservative, common historical names with an unambiguous modern mapping.
EXTRA_CITIES = [
    ("fengxiang", "凤翔", "陕西宝鸡·凤翔", 34.5212, 107.4007, ["凤翔", "凤翔府"]),
    ("huzhou", "湖州", "浙江湖州", 30.8943, 120.0868, ["湖州", "吴兴"]),
    ("dingzhou", "定州", "河北定州", 38.5163, 114.9904, ["定州", "中山府"]),
    ("zhengzhou", "郑州", "河南郑州", 34.7466, 113.6254, ["郑州", "管城"]),
    ("chenzhou_hn", "陈州", "河南淮阳", 33.7315, 114.8862, ["陈州", "宛丘"]),
    ("qinzhou_gs", "秦州", "甘肃天水", 34.5809, 105.7249, ["秦州", "天水"]),
    ("yingzhou_gd", "英州", "广东英德", 24.1857, 113.4150, ["英州", "英德"]),
    ("zhenzhou_js", "真州", "江苏仪征", 32.2723, 119.1848, ["真州", "仪真"]),
    ("yunzhou", "筠州", "江西高安", 28.4173, 115.3753, ["筠州", "高安"]),
    ("chaozhou", "潮州", "广东潮州", 23.6567, 116.6226, ["潮州"]),
    ("qiongzhou", "琼州", "海南海口", 20.0440, 110.1999, ["琼州", "琼山"]),
]

# Second-wave expansion: prefecture-level cities that recur constantly in
# Tang–Qing poetry but were missing from the seed gazetteer.  Coordinates are
# modern county/city centres and remain "city-level" (±15 km).
EXPANSION_CITIES = [
    ("xuchang", "许州", "河南许昌", 34.0354, 113.8523, ["许州", "许昌"]),
    ("songzhou", "宋州", "河南商丘", 34.4142, 115.6560, ["宋州", "睢阳", "商丘", "归德"]),
    ("bozhou", "亳州", "安徽亳州", 33.8446, 115.7784, ["亳州", "谯郡"]),
    ("suzhou_ah", "宿州", "安徽宿州", 33.6467, 116.9642, ["宿州"]),
    ("sizhou", "泗州", "江苏盱眙", 32.9500, 118.5200, ["泗州"]),
    ("huaizhou", "怀州", "河南沁阳", 35.0900, 112.6900, ["怀州", "沁阳"]),
    ("dengzhou_hn", "邓州", "河南邓州", 32.6800, 112.0800, ["邓州"]),
    ("caizhou", "蔡州", "河南汝南", 32.9900, 114.3600, ["蔡州", "汝南"]),
    ("guangzhou_hn", "光州", "河南潢川", 32.1300, 115.0500, ["光州", "潢川"]),
    ("shaanzhou", "陕州", "河南三门峡", 34.7700, 111.2000, ["陕州"]),
    ("yanzhou", "兖州", "山东济宁·兖州", 35.5500, 116.8300, ["兖州"]),
    ("caozhou", "曹州", "山东菏泽", 35.2300, 115.4800, ["曹州", "菏泽"]),
    ("jizhou_sd", "济州", "山东济宁", 35.4100, 116.5900, ["济州", "任城"]),
    ("laizhou", "莱州", "山东莱州", 37.1800, 119.9400, ["莱州", "掖县"]),
    ("yizhou_sd", "沂州", "山东临沂", 35.1000, 118.3500, ["沂州", "临沂"]),
    ("dongping", "东平", "山东东平", 35.9100, 116.4700, ["东平"]),
    ("huaian", "淮安", "江苏淮安", 33.6100, 119.0200, ["楚州", "淮安", "淮阴"]),
    ("gaoyou", "高邮", "江苏高邮", 32.7800, 119.4400, ["高邮"]),
    ("taizhou_js", "泰州", "江苏泰州", 32.4600, 119.9300, ["泰州"]),
    ("hefei", "庐州", "安徽合肥", 31.8200, 117.2300, ["庐州", "合肥"]),
    ("anqing", "舒州", "安徽安庆", 30.5300, 117.0600, ["舒州", "安庆"]),
    ("fengyang", "濠州", "安徽凤阳", 32.8700, 117.5600, ["濠州", "凤阳", "钟离"]),
    ("huizhou_ah", "徽州", "安徽歙县", 29.8700, 118.4300, ["徽州"]),
    ("suizhou", "随州", "湖北随州", 31.6900, 113.3800, ["随州"]),
    ("yingzhou_chu", "郢州", "湖北钟祥", 31.1700, 112.5900, ["郢州", "钟祥"]),
    ("guizhou_hb", "归州", "湖北秭归", 30.8300, 110.9800, ["归州", "秭归"]),
    ("fangzhou", "房州", "湖北房县", 32.0600, 110.7500, ["房州"]),
    ("qizhou", "蕲州", "湖北蕲春", 30.2300, 115.4300, ["蕲州", "蕲春"]),
    ("hanyang", "汉阳", "湖北武汉·汉阳", 30.5500, 114.2700, ["汉阳"]),
    ("langzhou", "朗州", "湖南常德", 29.0300, 111.7000, ["朗州", "常德", "武陵"]),
    ("chenzhou_hunan", "郴州", "湖南郴州", 25.7700, 113.0300, ["郴州"]),
    ("shaozhou_hn", "邵州", "湖南邵阳", 27.2400, 111.4700, ["邵州", "邵阳", "宝庆"]),
    ("daozhou", "道州", "湖南道县", 25.5200, 111.6000, ["道州"]),
    ("yuanzhou", "袁州", "江西宜春", 27.8000, 114.4200, ["袁州", "宜春"]),
    ("jizhou_jx", "吉州", "江西吉安", 27.1100, 114.9900, ["吉州", "吉安", "庐陵"]),
    ("fuzhou_jx", "抚州", "江西抚州", 27.9500, 116.3600, ["抚州", "临川"]),
    ("chuzhou_zj", "处州", "浙江丽水", 28.4700, 119.9200, ["处州", "丽水"]),
    ("quzhou", "衢州", "浙江衢州", 28.9700, 118.8600, ["衢州"]),
    ("jiaxing", "秀州", "浙江嘉兴", 30.7500, 120.7500, ["秀州", "嘉兴"]),
    ("jianzhou", "建州", "福建建瓯", 27.0300, 118.3200, ["建州", "建瓯"]),
    ("tingzhou", "汀州", "福建长汀", 25.8300, 116.3500, ["汀州", "长汀"]),
    ("xinghua", "兴化", "福建莆田", 25.4300, 119.0100, ["兴化", "莆田"]),
    ("luzhou_sc", "泸州", "四川泸州", 28.8700, 105.4400, ["泸州", "江阳"]),
    ("suining", "遂州", "四川遂宁", 30.5300, 105.5900, ["遂州"]),
    ("zizhou", "梓州", "四川三台", 31.0900, 105.0900, ["梓州"]),
    ("langzhou_sc", "阆州", "四川阆中", 31.5600, 105.9700, ["阆州", "阆中"]),
    ("lizhou", "利州", "四川广元", 32.4400, 105.8400, ["利州", "广元"]),
    ("mianzhou", "绵州", "四川绵阳", 31.4700, 104.6800, ["绵州", "绵阳"]),
    ("jiazhou", "嘉州", "四川乐山", 29.5500, 103.7700, ["嘉州", "乐山"]),
    ("yazhou", "雅州", "四川雅安", 29.9800, 103.0100, ["雅州", "雅安"]),
    ("fuzhou_sc", "涪州", "重庆涪陵", 29.7000, 107.3900, ["涪州", "涪陵"]),
    ("wanzhou", "万州", "重庆万州", 30.8100, 108.3800, ["万州"]),
    ("zhongzhou", "忠州", "重庆忠县", 30.2900, 108.0400, ["忠州"]),
    ("hezhou_sc", "合州", "重庆合川", 29.9700, 106.2700, ["合州"]),
    ("zhaoqing", "端州", "广东肇庆", 23.0500, 112.4600, ["端州", "肇庆"]),
    ("gaozhou", "高州", "广东高州", 21.9100, 110.8500, ["高州"]),
    ("leizhou", "雷州", "广东雷州", 20.9100, 110.0800, ["雷州"]),
    ("meizhou_gd", "梅州", "广东梅州", 24.2900, 116.1200, ["梅州", "程乡"]),
    ("lianzhou_gd", "连州", "广东连州", 24.7800, 112.3800, ["连州"]),
    ("liuzhou", "柳州", "广西柳州", 24.3300, 109.4300, ["柳州"]),
    ("nanning", "邕州", "广西南宁", 22.8200, 108.3700, ["邕州", "南宁"]),
    ("xunzhou", "浔州", "广西桂平", 23.3900, 110.0700, ["浔州", "桂平"]),
    ("tongzhou_sx", "同州", "陕西大荔", 34.7900, 109.7700, ["同州"]),
    ("yaozhou", "耀州", "陕西铜川·耀州", 34.9100, 108.9800, ["耀州"]),
    ("yanzhou_sx", "延州", "陕西延安", 36.5800, 109.4900, ["延州", "延安"]),
    ("qingzhou_gs", "庆州", "甘肃庆阳", 35.9900, 107.6400, ["庆州", "庆阳"]),
    ("jingzhou_gs", "泾州", "甘肃泾川", 35.3300, 107.3600, ["泾州"]),
    ("lingzhou", "灵州", "宁夏灵武", 38.1000, 106.3400, ["灵州", "灵武"]),
    ("chengzhou_gs", "成州", "甘肃成县", 33.7400, 105.7300, ["成州"]),
    ("zhaozhou", "赵州", "河北赵县", 37.7500, 114.7800, ["赵州"]),
    ("xingzhou", "邢州", "河北邢台", 37.0700, 114.5000, ["邢州", "邢台"]),
    ("cizhou", "磁州", "河北磁县", 36.3800, 114.3800, ["磁州"]),
    ("jizhou_hb", "冀州", "河北衡水·冀州", 37.5700, 115.5700, ["冀州"]),
    ("yingzhou_hb", "瀛州", "河北河间", 38.4200, 116.0900, ["瀛州", "河间"]),
    ("xinjiang_shanxi", "绛州", "山西新绛", 35.6100, 111.2200, ["绛州", "新绛"]),
    ("fenzhou", "汾州", "山西汾阳", 37.2700, 111.7800, ["汾州", "汾阳"]),
    ("daizhou", "代州", "山西代县", 39.0700, 112.9600, ["代州", "雁门"]),
    ("shuozhou", "朔州", "山西朔州", 39.3300, 112.4300, ["朔州"]),
    ("liaoyang", "辽阳", "辽宁辽阳", 41.2700, 123.2400, ["辽阳"]),
    ("dali", "大理", "云南大理", 25.6100, 100.2700, ["大理"]),
    ("kunming", "鄯阐", "云南昆明", 25.0400, 102.7100, ["鄯阐", "昆明"]),
    ("guiyang", "贵州", "贵州贵阳", 26.6500, 106.6300, ["贵阳"]),
    ("zunyi", "播州", "贵州遵义", 27.7300, 106.9300, ["播州", "遵义"]),
]

# Landmark-level records override same aliases previously attached to a city.
# Tuple fields: id, historical name, modern label, lat, lng, aliases,
#               parent city id, approximate error radius in metres.
LANDMARKS = [
    ("chibi_huangzhou", "赤鼻矶", "湖北黄冈·东坡赤壁", 30.4478, 114.8726, ["赤鼻矶", "东坡赤壁"], "huangzhou", 500),
    ("jinshan_temple", "金山寺", "江苏镇江·金山寺", 32.2091, 119.4155, ["金山寺"], "zhenjiang", 300),
    ("langya_mountain", "琅琊山", "安徽滁州·琅琊山", 32.2824, 118.2689, ["琅琊山"], "chuzhou", 1000),
    ("jingting_mountain", "敬亭山", "安徽宣城·敬亭山", 30.9800, 118.7197, ["敬亭山"], "xuanzhou", 1200),
    ("tiantai_mountain", "天台山", "浙江天台·天台山", 29.2548, 121.0450, ["天台山"], "taizhou_zj", 3000),
    ("baidi_city", "白帝城", "重庆奉节·白帝城", 31.0449, 109.5766, ["白帝城"], "kuizhou", 500),
    ("wolonggang", "卧龙冈", "河南南阳·卧龙冈", 32.9752, 112.5005, ["卧龙冈"], "nanyang", 500),
    ("lushan", "庐山", "江西九江·庐山", 29.5660, 115.9730, ["庐山", "匡庐"], "jiujiang", 5000),
    ("dongting_lake", "洞庭湖", "湖南岳阳·洞庭湖", 29.3100, 112.9500, ["洞庭湖", "洞庭"], "yueyang", 15000),
    ("heng_mountain", "衡山", "湖南衡阳·衡山", 27.2350, 112.7340, ["衡山", "南岳"], "hengyang", 4000),
    ("yueyang_tower", "岳阳楼", "湖南岳阳·岳阳楼", 29.3849, 113.0884, ["岳阳楼"], "yueyang", 100),
    ("yellow_crane_tower", "黄鹤楼", "湖北武汉·黄鹤楼", 30.5445, 114.3021, ["黄鹤楼"], "wuchang", 100),
    ("tengwang_pavilion", "滕王阁", "江西南昌·滕王阁", 28.6813, 115.8817, ["滕王阁"], "nanchang", 100),
    ("hanshan_temple", "寒山寺", "江苏苏州·寒山寺", 31.3120, 120.5640, ["寒山寺"], "suzhou", 150),
    ("qujiang_pool", "曲江", "陕西西安·曲江池", 34.2089, 108.9777, ["曲江池"], "changan", 1500),
    ("zhongnan_mountain", "终南山", "陕西西安·终南山", 33.9470, 108.7980, ["终南山"], "changan", 10000),
    ("emei_mountain", "峨眉山", "四川乐山·峨眉山", 29.5398, 103.3330, ["峨眉山", "峨眉"], "chengdu", 5000),
    ("jianmen_pass", "剑门关", "四川广元·剑门关", 32.2144, 105.5702, ["剑门关", "剑门"], "hanzhong", 1000),
    ("poyang_lake", "鄱阳湖", "江西九江·鄱阳湖", 29.1110, 116.2500, ["鄱阳湖", "彭蠡"], "jiujiang", 20000),
    ("tai_lake", "太湖", "江苏无锡·太湖", 31.2400, 120.1400, ["太湖", "震泽"], "suzhou", 20000),
]

# Second-wave landmarks: famous scenic/temple sites that deserve better than
# a city-centre pin.
EXPANSION_LANDMARKS = [
    ("west_lake", "西湖", "浙江杭州·西湖", 30.2431, 120.1500, ["西湖"], "hangzhou", 3000),
    ("lingyin_temple", "灵隐寺", "浙江杭州·灵隐寺", 30.2400, 120.1000, ["灵隐寺"], "hangzhou", 300),
    ("huqiu", "虎丘", "江苏苏州·虎丘", 31.3400, 120.5800, ["虎丘"], "suzhou", 500),
    ("daming_lake", "大明湖", "山东济南·大明湖", 36.6700, 117.0200, ["大明湖"], "jinan", 800),
    ("yuelu_mountain", "岳麓山", "湖南长沙·岳麓山", 28.1800, 112.9400, ["岳麓山"], "changsha", 1000),
    ("wutai_mountain", "五台山", "山西忻州·五台山", 39.0100, 113.5900, ["五台山"], "taiyuan", 5000),
    ("putuo_mountain", "普陀山", "浙江舟山·普陀山", 29.9800, 122.2900, ["普陀山"], "ningbo", 3000),
    ("yandang_mountain", "雁荡山", "浙江温州·雁荡山", 28.3700, 121.0700, ["雁荡山"], "wenzhou", 5000),
    ("jiuhua_mountain", "九华山", "安徽池州·九华山", 30.4800, 117.8000, ["九华山"], "chizhou", 4000),
    ("wuyi_mountain", "武夷山", "福建武夷山", 27.7200, 117.6800, ["武夷山"], "jianzhou", 5000),
    ("fuchun_river", "富春江", "浙江杭州·富春江", 29.8000, 119.8000, ["富春江"], "hangzhou", 10000),
    ("xiang_river", "湘江", "湖南长沙·湘江", 28.5000, 112.9700, ["湘江"], "changsha", 10000),
    ("qiantang_river", "钱塘江", "浙江杭州·钱塘江", 30.1000, 120.5000, ["钱塘江", "钱塘潮"], "hangzhou", 10000),
]

# These aliases are valid historical place names, but are also common personal
# names or ordinary words.  We retain title matches, while body-only matches are
# omitted unless a future disambiguator supplies stronger context.
AMBIGUOUS_IN_BODY = {
    "南山", "金山", "曲江", "南海", "常山", "平阳", "梁州", "中山府",
}

# Tune names and fixed literary forms can contain a valid place name without
# referring to that place in the work.  Suppress those title-only false hits.
TITLE_ALIAS_EXCLUSIONS = {
    "甘州": re.compile(r"八声甘州|甘州曲|甘州令"),
    "凉州": re.compile(r"凉州词|凉州曲|凉州令"),
    "扬州": re.compile(r"扬州慢"),
    "蓬莱": re.compile(r"醉蓬莱"),
    "西湖": re.compile(r"西湖子|西湖词(?![·\s]*[咏题和])"),
}

# Body-match disambiguation: some aliases are place names AND stock metaphors.
# A body hit only counts when its local context supports the real place.
def body_alias_allowed(text: str, alias: str, start: int, end: int) -> bool:
    """Reject metaphorical body hits (蓬莱仙境、五云中、泰山北斗…) by context."""
    window = text[max(0, start - 24): min(len(text), end + 24)]
    if alias == "蓬莱":
        # Real 登州·蓬莱閣 leaves concrete traces; the fairy isle does not.
        if re.search(r"蓬莱阁|登州|莱州|海市|蜃楼|蜃气|登莱", window):
            return True
        if re.search(r"仙|方丈|瀛洲|羽化|求仙|仙山|蓬莱岛|蓬莱宫|蓬莱境|蓬莱阙|水浅|清浅", window):
            return False
        return False
    if alias == "云中":
        if re.search(r"五云|祥云|白云|云中君|云中子|瑞云", window):
            return False
        if re.search(r"云中郡|大同|平城|云州|雁门|朔方|塞上|边城", window):
            return True
        if re.search(r"(?:赴|往|入|归|送|过|至|到|发).{0,3}云中|云中.{0,3}(?:守|刺史|太守)", window):
            return True
        return False
    if alias == "峨眉":
        if re.search(r"峨眉山|峨眉月|雪|蜀|登|游", window):
            return True
        if re.search(r"黛|扫眉|画眉|蛾眉|眉妩", window):
            return False
        return True
    if alias == "泰山":
        if re.search(r"泰山北斗|重于泰山|稳如泰山|泰山压|泰山崩", window):
            return False
        return True
    return True

WRITING_CUES = re.compile(r"(?:宿|寓|泊|次|至|到|发|过|游|登|在|自|赴|谪|贬)")


def gazetteer() -> list[dict[str, object]]:
    """Return city and landmark records, assigning an alias to its most precise place."""
    all_landmarks = [*LANDMARKS, *EXPANSION_LANDMARKS]
    landmark_aliases = {alias for item in all_landmarks for alias in item[5]}
    records: list[dict[str, object]] = []
    for place_id, historical, modern, lat, lng, aliases in [*PLACES, *EXTRA_CITIES, *EXPANSION_CITIES]:
        filtered = [alias for alias in aliases if alias not in landmark_aliases]
        records.append({
            "id": place_id,
            "historical": historical,
            "modern": modern,
            "lat": lat,
            "lng": lng,
            "aliases": filtered,
            "level": "city",
            "accuracy_m": 15000,
            "parent_id": None,
        })
    for place_id, historical, modern, lat, lng, aliases, parent_id, accuracy_m in all_landmarks:
        records.append({
            "id": place_id,
            "historical": historical,
            "modern": modern,
            "lat": lat,
            "lng": lng,
            "aliases": aliases,
            "level": "landmark" if accuracy_m <= 1500 else "natural_area",
            "accuracy_m": accuracy_m,
            "parent_id": parent_id,
        })
    return records


def evidence_snippet(text: str, start: int, end: int, radius: int = 24) -> str:
    """Keep a short, reviewable source snippet around a matched alias."""
    left = max(0, start - radius)
    right = min(len(text), end + radius)
    prefix = "…" if left else ""
    suffix = "…" if right < len(text) else ""
    return f"{prefix}{text[left:right]}{suffix}"


def relation_for_title(title: str, start: int, end: int) -> str:
    """A cue near a title place suggests, but does not prove, a writing/travel place."""
    context = title[max(0, start - 4):min(len(title), end + 4)]
    return "possible_writing_place" if WRITING_CUES.search(context) else "subject_place"


def title_alias_allowed(title: str, alias: str) -> bool:
    """Reject known tune/form names whose embedded place word is not evidence."""
    exclusion = TITLE_ALIAS_EXCLUSIONS.get(alias)
    return exclusion is None or exclusion.search(title) is None


def title_key(title: str) -> str:
    """Normalize punctuation used inconsistently across the two source corpora."""
    return re.sub(r"[·・\s（）()]", "", title)


def main() -> None:
    db = sqlite3.connect(DB_PATH)
    records = gazetteer()
    db.executescript(
        """
        DROP TABLE IF EXISTS poem_places;
        DROP TABLE IF EXISTS places;
        CREATE TABLE places (
          id TEXT PRIMARY KEY,
          historical_name TEXT NOT NULL,
          modern_name TEXT NOT NULL,
          lat REAL NOT NULL,
          lng REAL NOT NULL,
          aliases TEXT NOT NULL,
          level TEXT NOT NULL,
          accuracy_m INTEGER NOT NULL,
          parent_id TEXT
        );
        CREATE TABLE poem_places (
          poem_id TEXT NOT NULL,
          place_id TEXT NOT NULL,
          method TEXT NOT NULL,
          confidence TEXT NOT NULL,
          evidence TEXT NOT NULL,
          relation_type TEXT NOT NULL,
          source_field TEXT NOT NULL,
          PRIMARY KEY (poem_id, place_id),
          FOREIGN KEY (poem_id) REFERENCES poems(id),
          FOREIGN KEY (place_id) REFERENCES places(id)
        );
        """
    )
    db.executemany(
        "INSERT INTO places VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            (
                item["id"], item["historical"], item["modern"],
                item["lat"], item["lng"],
                json.dumps(item["aliases"], ensure_ascii=False),
                item["level"], item["accuracy_m"], item["parent_id"],
            )
            for item in records
        ],
    )

    alias_to_place: dict[str, dict[str, object]] = {}
    for item in records:
        for alias in item["aliases"]:
            alias_to_place[str(alias)] = item
    alias_pattern = re.compile(
        "|".join(re.escape(alias) for alias in sorted(alias_to_place, key=len, reverse=True))
    )

    rows = db.execute("SELECT id, title, body FROM poems")
    batch: list[tuple[str, str, str, str, str, str, str]] = []
    for poem_id, title, body in rows:
        found_places: set[str] = set()
        for match in alias_pattern.finditer(title):
            alias = match.group(0)
            if not title_alias_allowed(title, alias):
                continue
            place = alias_to_place[alias]
            place_id = str(place["id"])
            if place_id in found_places:
                continue
            batch.append((
                poem_id,
                place_id,
                "title_explicit",
                "high",
                f"题目：{evidence_snippet(title, match.start(), match.end())}",
                relation_for_title(title, match.start(), match.end()),
                "title",
            ))
            found_places.add(place_id)

        for match in alias_pattern.finditer(body):
            alias = match.group(0)
            place = alias_to_place[alias]
            place_id = str(place["id"])
            if place_id in found_places or alias in AMBIGUOUS_IN_BODY:
                continue
            if not body_alias_allowed(body, alias, match.start(), match.end()):
                continue
            batch.append((
                poem_id,
                place_id,
                "body_explicit",
                "low",
                f"正文：{evidence_snippet(body, match.start(), match.end())}",
                "mentioned_place",
                "body",
            ))
            found_places.add(place_id)

        if len(batch) >= 5000:
            db.executemany("INSERT OR IGNORE INTO poem_places VALUES (?, ?, ?, ?, ?, ?, ?)", batch)
            batch.clear()
    if batch:
        db.executemany("INSERT OR IGNORE INTO poem_places VALUES (?, ?, ?, ?, ?, ?, ?)", batch)

    # Reuse the locally generated Su Shi chronology as a first author-itinerary
    # layer.  It is kept separate from lexical matching so its provenance and
    # confidence remain visible to the UI and future reviewers.
    chronology_path = ROOT / "enriched-poems.json"
    chronology_inserted = 0
    if chronology_path.exists():
        enriched = json.loads(chronology_path.read_text(encoding="utf-8"))
        inferred_by_title = {
            title_key(poem["title"]): poem
            for poem in enriched.get("poems", [])
            if poem.get("locationInference")
        }
        place_id_aliases = {"bianjing": "kaifeng"}
        chronology_batch: list[tuple[str, str, str, str, str, str, str]] = []
        valid_place_ids = {str(item["id"]) for item in records}
        for poem_id, title in db.execute(
            "SELECT id, title FROM poems WHERE author IN ('苏轼', '蘇軾')"
        ):
            inferred = inferred_by_title.get(title_key(title))
            if not inferred:
                continue
            location = inferred["locationInference"]
            place_id = place_id_aliases.get(location["placeId"], location["placeId"])
            if place_id not in valid_place_ids:
                continue
            date = inferred.get("yearLabel") or inferred.get("year") or "年代未定"
            chronology_batch.append((
                poem_id,
                place_id,
                "author_chronology",
                location.get("confidence") or "medium",
                f"苏轼编年（{date}）：{location.get('basis') or '据生平行迹推定'}",
                "possible_writing_place",
                "chronology",
            ))
        before = db.total_changes
        db.executemany(
            "INSERT OR IGNORE INTO poem_places VALUES (?, ?, ?, ?, ?, ?, ?)",
            chronology_batch,
        )
        chronology_inserted = db.total_changes - before

    db.executescript(
        """
        CREATE INDEX idx_poem_places_place ON poem_places(place_id, poem_id);
        CREATE INDEX idx_poem_places_poem ON poem_places(poem_id);
        """
    )
    link_count = db.execute("SELECT COUNT(*) FROM poem_places").fetchone()[0]
    matched_count = db.execute(
        "SELECT COUNT(DISTINCT poem_id) FROM poem_places"
    ).fetchone()[0]
    title_count = db.execute(
        "SELECT COUNT(DISTINCT poem_id) FROM poem_places WHERE source_field = 'title'"
    ).fetchone()[0]
    body_only_count = db.execute(
        """
        SELECT COUNT(DISTINCT body.poem_id)
        FROM poem_places body
        WHERE body.source_field = 'body'
          AND NOT EXISTS (
            SELECT 1 FROM poem_places stronger
            WHERE stronger.poem_id = body.poem_id
              AND stronger.source_field IN ('title', 'chronology')
          )
        """
    ).fetchone()[0]
    chronology_count = db.execute(
        "SELECT COUNT(DISTINCT poem_id) FROM poem_places WHERE source_field = 'chronology'"
    ).fetchone()[0]
    db.execute(
        "INSERT OR REPLACE INTO meta VALUES (?, ?)",
        ("place_index", json.dumps({
            "schema_version": 2,
            "places": len(records),
            "city_places": sum(item["level"] == "city" for item in records),
            "landmark_places": sum(item["level"] == "landmark" for item in records),
            "natural_area_places": sum(item["level"] == "natural_area" for item in records),
            "matched_poems": matched_count,
            "title_matched_poems": title_count,
            "body_only_matched_poems": body_only_count,
            "chronology_matched_poems": chronology_count,
            "chronology_links_added": chronology_inserted,
            "links": link_count,
            "methods": [
                "explicit place names in titles",
                "explicit place mentions in bodies",
                "Su Shi author chronology",
            ],
        }, ensure_ascii=False)),
    )
    db.commit()
    db.execute("PRAGMA optimize")
    db.close()
    print(
        json.dumps(
            {
                "places": len(records),
                "matched_poems": matched_count,
                "title_matched_poems": title_count,
                "body_only_matched_poems": body_only_count,
                "chronology_matched_poems": chronology_count,
                "chronology_links_added": chronology_inserted,
                "links": link_count,
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
