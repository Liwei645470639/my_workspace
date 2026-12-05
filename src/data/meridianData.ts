import {
  BaguaInfo,
  CityPreset,
  MeridianAlarm,
  MeridianCirculationStatus,
  MountainInfo,
  ShichenInfo,
  SolarTermInfo,
  WeatherInfo,
} from '../types/meridian';
import {EXTRA_MERIDIANS, MERIDIAN_ALL_ACUPOINTS} from './meridianAcupoints';

export {EXTRA_MERIDIANS};

// 《黄帝内经·灵枢》（《经脉》《脉度》《五十营》）十二经脉流注总诀
export const MERIDIAN_CIRCULATION_CANON = {
  flowSummary:
    '手太阴肺经 → 手阳明大肠经 → 足阳明胃经 → 足太阴脾经 → 手少阴心经 → 手太阳小肠经 → 足太阳膀胱经 → 足少阴肾经 → 手厥阴心包经 → 手少阳三焦经 → 足少阳胆经 → 足厥阴肝经 → 复归肺经',
  directionSummary:
    '手三阴从胸走手，手三阳从手走头，足三阳从头走足，足三阴从足走腹（胸腹）。',
  junctionSummary:
    '相表里的阴阳经在四肢末端交接，同名阳经在头面部交接，阴经与阴经在胸中交接。',
  dynamicsSummary:
    '气血流注靠宗气与经脉之气的推动，并依赖脏腑功能协调配合。',
  wushiYingNote:
    '《灵枢·五十营》：“人一呼脉行三寸，一吸脉行三寸，呼吸定息脉行六寸”，一昼夜约一万三千五百息，气行八百一十丈，周身五十度（每度16丈2尺，约28.8分钟一周）。',
};

// 十二时辰：南上(午12:00=0°) 北下(子00:00=180°) 东左(卯06:00=270°) 西右(酉18:00=90°)
// 顺时针流注：午 -> 未 -> 申 -> 酉 -> 戌 -> 亥 -> 子 -> 丑 -> 寅 -> 卯 -> 辰 -> 巳
const RAW_SHICHEN_LIST: Array<Omit<ShichenInfo, 'allAcupoints'>> = [
  {
    id: 'wu',
    branch: '午',
    hoursLabel: '11-13',
    startHour: 11,
    endHour: 13,
    centerAngleDeg: 0,
    meridian: '手少阴心经',
    shortMeridian: '心经',
    flowOrder: 5,
    organYinYang: '心阴',
    element: '火',
    elementDisplay: '火',
    tone: '徵',
    stem: '丁',
    advice: '心经当令 · 宜静心小憩',
    shortAdvice: '宜静心小憩',
    detailNote: '午时心火最旺，适合用过午餐后静坐或小睡片刻，以养心神。',
    fillColor: '#F9ECEA',
    activeFillColor: '#F5DAD6',
    accentTextColor: '#A94438',
    acupointCount: 9,
    classicLength: '3尺5寸',
    directionRule: '手三阴 · 从胸走手',
    junctionRule: '小指端（少冲）交接手太阳小肠经',
    startAcupoint: '极泉（腋窝）',
    endAcupoint: '少冲（小指端）',
    yuanPoint: '神门',
    fiveShuPoints: {
      jing: '少冲',
      xing: '少府',
      shu: '神门',
      jingRiver: '灵道',
      he: '少海',
    },
    pathwayNodes: [
      {
        name: '极泉',
        location: '腋窝顶点动脉搏动处',
        note: '起于心中出属心系，斜出腋下极泉，宽胸理气',
      },
      {
        name: '少海',
        location: '肘横纹内侧端与肱骨内上髁间',
        note: '心经合穴（水），下行循臑内后廉，清心安神',
      },
      {
        name: '通里',
        location: '前臂前区腕横纹上1寸',
        note: '心经络穴，别走手太阳小肠经，宁心益智',
      },
      {
        name: '阴郄',
        location: '腕掌侧横纹上0.5寸',
        note: '心经郄穴，滋阴潜阳、敛汗止悸',
      },
      {
        name: '神门',
        location: '腕掌侧横纹尺侧端凹陷',
        note: '心经原穴兼输穴，养心安神、定志安眠主穴',
      },
      {
        name: '少冲',
        location: '小指末节桡侧指甲角旁',
        note: '心经井穴（木），手少阴终穴，交接手太阳小肠经',
      },
    ],
    branchDetail: {
      zodiac: '马',
      yinYangWuxing: '阳火',
      periodName: '日中',
      etymology: '《说文》：“午，啎也。五月阴气午逆阳，冒地而出。”',
      meaning: '十二地支第七位，正南日中。阳气盛极而阴气初萌，阴阳交会，心火最旺，宜小憩养阴以和阴阳。',
    },
  },
  {
    id: 'wei',
    branch: '未',
    hoursLabel: '13-15',
    startHour: 13,
    endHour: 15,
    centerAngleDeg: 30,
    meridian: '手太阳小肠经',
    shortMeridian: '小肠经',
    flowOrder: 6,
    organYinYang: '小肠阳',
    element: '火',
    elementDisplay: '火',
    tone: '徵',
    stem: '丙',
    advice: '小肠经当令 · 宜温水促吸收',
    shortAdvice: '宜温水吸收',
    detailNote: '小肠分清泌浊，吸收午餐精华，适合饮温开水、舒展肩颈。',
    fillColor: '#FAF0EE',
    activeFillColor: '#F5DAD6',
    accentTextColor: '#A94438',
    acupointCount: 19,
    classicLength: '5尺',
    directionRule: '手三阳 · 从手走头',
    junctionRule: '目内眦（睛明）交接足太阳膀胱经',
    startAcupoint: '少泽（小指端）',
    endAcupoint: '听宫（耳屏前）',
    yuanPoint: '腕骨',
    fiveShuPoints: {
      jing: '少泽',
      xing: '前谷',
      shu: '后溪',
      jingRiver: '阳谷',
      he: '小海',
    },
    pathwayNodes: [
      {
        name: '少泽',
        location: '小指末节尺侧指甲角旁',
        note: '小肠经井穴（金），承接手少阴心经气血',
      },
      {
        name: '后溪',
        location: '手内侧第5掌指关节尺侧近端',
        note: '小肠经输穴，八脉交会通督脉，舒项强护腰背',
      },
      {
        name: '腕骨',
        location: '手背尺侧第5掌骨基底与钩骨间',
        note: '小肠经原穴，助小肠分清泌浊、化湿通络',
      },
      {
        name: '小海',
        location: '肘后尺骨鹰嘴与肱骨内上髁间',
        note: '小肠经合穴（土），循臂外后廉上行清郁热',
      },
      {
        name: '天宗',
        location: '肩胛冈中点下窝处',
        note: '绕行肩胛交肩上，入缺盆络心、循咽下膈抵胃属小肠',
      },
      {
        name: '听宫',
        location: '面部耳屏前下颌骨髁状突后方',
        note: '小肠经终穴，支者上目内眦交接足太阳膀胱经',
      },
    ],
    branchDetail: {
      zodiac: '羊',
      yinYangWuxing: '阴土',
      periodName: '日昳',
      etymology: '《说文》：“未，味也。六月滋味也，五行木老于未，象木重枝叶也。”',
      meaning: '十二地支第八位，日昳之时（13:00–15:00）。草木繁茂成熟、五谷渐有滋味，土气化育万物，对应小肠经分清泌浊、吸收精微。',
    },
  },
  {
    id: 'shen',
    branch: '申',
    hoursLabel: '15-17',
    startHour: 15,
    endHour: 17,
    centerAngleDeg: 60,
    meridian: '足太阳膀胱经',
    shortMeridian: '膀胱经',
    flowOrder: 7,
    organYinYang: '膀胱阳',
    element: '水',
    elementDisplay: '水',
    tone: '羽',
    stem: '壬',
    advice: '膀胱经当令 · 宜勤饮水排浊',
    shortAdvice: '宜饮水排浊',
    detailNote: '下午精力回升，膀胱经主津液气化，适合专注工作并适度补水。',
    fillColor: '#ECF3FA',
    activeFillColor: '#DAEAF7',
    accentTextColor: '#2E6295',
    acupointCount: 67,
    classicLength: '8尺',
    directionRule: '足三阳 · 从头走足',
    junctionRule: '足小趾端（至阴）交接足少阴肾经',
    startAcupoint: '睛明（目内眦）',
    endAcupoint: '至阴（足小趾端）',
    yuanPoint: '京骨',
    fiveShuPoints: {
      jing: '至阴',
      xing: '通谷',
      shu: '束骨',
      jingRiver: '昆仑',
      he: '委中',
    },
    pathwayNodes: [
      {
        name: '睛明',
        location: '目内眦内上方眶内侧壁凹陷',
        note: '膀胱经起穴，承接手太阳小肠经，上额交巅',
      },
      {
        name: '天柱',
        location: '项部后发际正中旁1.3寸',
        note: '从巅入络脑，还出别下项，舒缓头项紧绷',
      },
      {
        name: '肾俞',
        location: '第2腰椎棘突下旁开1.5寸（背俞带）',
        note: '循肩膊内夹脊抵腰中，五脏六腑背俞皆系于此，络肾属膀胱',
      },
      {
        name: '委中',
        location: '膝后腘横纹中点',
        note: '膀胱经合穴（土），四总穴“腰背委中求”',
      },
      {
        name: '昆仑',
        location: '外踝尖与跟腱之间凹陷',
        note: '膀胱经经穴（火），贯腨内出外踝后，舒筋活血',
      },
      {
        name: '至阴',
        location: '足小趾末节外侧趾甲角旁',
        note: '膀胱经井穴（金），足太阳终穴，斜趋足心交接肾经',
      },
    ],
    branchDetail: {
      zodiac: '猴',
      yinYangWuxing: '阳金',
      periodName: '哺时',
      etymology: '《史记·律书》：“申者，言阴用事，申贼万物。”《说文》：“申，神也。”',
      meaning: '十二地支第九位，哺时（15:00–17:00）。阳气渐收而肃杀之气初行，万物形体皆成，人体津液气化最盛，宜补水伸展。',
    },
  },
  {
    id: 'you',
    branch: '酉',
    hoursLabel: '17-19',
    startHour: 17,
    endHour: 19,
    centerAngleDeg: 90,
    meridian: '足少阴肾经',
    shortMeridian: '肾经',
    flowOrder: 8,
    organYinYang: '肾阴',
    element: '水',
    elementDisplay: '水',
    tone: '羽',
    stem: '癸',
    advice: '肾经当令 · 宜静养休息',
    shortAdvice: '宜静养休息',
    detailNote: '日暮阳收，肾经藏精纳气，适合结束繁重事务、清淡晚餐并放缓节奏。',
    fillColor: '#EBF2FA',
    activeFillColor: '#FDE8E6',
    accentTextColor: '#2E6295',
    acupointCount: 27,
    classicLength: '6尺5寸',
    directionRule: '足三阴 · 从足走胸腹',
    junctionRule: '胸中交接手厥阴心包经',
    startAcupoint: '涌泉（足心）',
    endAcupoint: '俞府（锁骨下）',
    yuanPoint: '太溪',
    fiveShuPoints: {
      jing: '涌泉',
      xing: '然谷',
      shu: '太溪',
      jingRiver: '复溜',
      he: '阴谷',
    },
    pathwayNodes: [
      {
        name: '涌泉',
        location: '足底前部第2、3趾缝纹头端后凹陷',
        note: '肾经井穴（木），承接膀胱经，引火归元、启肾气',
      },
      {
        name: '然谷',
        location: '足内侧舟骨粗隆下方赤白肉际',
        note: '肾经荥穴（火），滋阴清热、调和下焦',
      },
      {
        name: '太溪',
        location: '内踝尖与跟腱之间凹陷',
        note: '肾经原穴兼输穴，《脉经》重太溪诊肾气盛衰',
      },
      {
        name: '复溜',
        location: '小腿内侧太溪上2寸跟腱前缘',
        note: '肾经经穴（金），滋肾水、固表调津液',
      },
      {
        name: '阴谷',
        location: '膝后腘横纹内侧端两肌腱间',
        note: '肾经合穴（水），上股内后廉贯脊属肾络膀胱',
      },
      {
        name: '俞府',
        location: '胸部锁骨下缘前正中线旁2寸',
        note: '肾经终穴，直者从肾上贯肝膈入肺中，胸中注心包经',
      },
    ],
    branchDetail: {
      zodiac: '鸡',
      yinYangWuxing: '阴金',
      periodName: '日入',
      etymology: '《说文》：“酉，就也。八月黍成，可为酎酒，象古文酉之形。”',
      meaning: '十二地支第十位，日入正西（17:00–19:00）。秋实成熟酿酒、日暮万物归宿收藏之时，人体肾经藏精纳气，宜静养蓄精。',
    },
  },
  {
    id: 'xu',
    branch: '戌',
    hoursLabel: '19-21',
    startHour: 19,
    endHour: 21,
    centerAngleDeg: 120,
    meridian: '手厥阴心包经',
    shortMeridian: '心包经',
    flowOrder: 9,
    organYinYang: '心包阴',
    element: '水',
    elementDisplay: '水*',
    tone: '羽',
    stem: '戊',
    advice: '心包经当令 · 宜散步愉悦情志',
    shortAdvice: '宜散步舒心',
    detailNote: '心包代心受邪，晚间适合轻柔散步、聆听舒缓音乐，为入眠做准备。',
    fillColor: '#EDF4FA',
    activeFillColor: '#DAEAF7',
    accentTextColor: '#2E6295',
    acupointCount: 9,
    classicLength: '3尺5寸',
    directionRule: '手三阴 · 从胸走手',
    junctionRule: '无名指端（经中冲支脉）交接手少阳三焦经',
    startAcupoint: '天池（胸外侧）',
    endAcupoint: '中冲（中指端）',
    yuanPoint: '大陵',
    fiveShuPoints: {
      jing: '中冲',
      xing: '劳宫',
      shu: '大陵',
      jingRiver: '间使',
      he: '曲泽',
    },
    pathwayNodes: [
      {
        name: '天池',
        location: '前胸第4肋间隙前正中线旁5寸',
        note: '心包经起穴，起于胸中出属心包络，下膈历络三焦',
      },
      {
        name: '曲泽',
        location: '肘横纹上肱二头肌腱尺侧缘',
        note: '心包经合穴（水），循臂内行两筋之间，清心解郁',
      },
      {
        name: '间使',
        location: '腕掌侧横纹上3寸两筋间',
        note: '心包经经穴（金），宽胸理气、宁神定悸',
      },
      {
        name: '内关',
        location: '腕掌侧横纹上2寸两筋间',
        note: '心包经络穴，八脉交会通阴维，护心主胸胃',
      },
      {
        name: '大陵',
        location: '腕掌侧远端横纹中点',
        note: '心包经原穴兼输穴，平心火、安晚间情志',
      },
      {
        name: '中冲',
        location: '中指末节尖端中央',
        note: '心包经井穴（木），掌中支脉循小指次指出其端交三焦经',
      },
    ],
    branchDetail: {
      zodiac: '狗',
      yinYangWuxing: '阳土',
      periodName: '黄昏',
      etymology: '《说文》：“戌，灭也。九月阳气微，万物毕成，阳下入地也。”',
      meaning: '十二地支第十一位，黄昏时分（19:00–21:00）。夕阳已落而暮色初合，万物归库收藏，心包经当令护心安神，宜舒缓散步。',
    },
  },
  {
    id: 'hai',
    branch: '亥',
    hoursLabel: '21-23',
    startHour: 21,
    endHour: 23,
    centerAngleDeg: 150,
    meridian: '手少阳三焦经',
    shortMeridian: '三焦经',
    flowOrder: 10,
    organYinYang: '三焦阳',
    element: '水',
    elementDisplay: '水*',
    tone: '羽',
    stem: '丙',
    advice: '三焦经当令 · 宜泡脚准备就寝',
    shortAdvice: '宜泡脚安神',
    detailNote: '三焦通百脉，此时阴气渐盛，宜远离屏幕、温水泡脚、安神入睡。',
    fillColor: '#EEF5FB',
    activeFillColor: '#DAEAF7',
    accentTextColor: '#2E6295',
    acupointCount: 23,
    classicLength: '5尺',
    directionRule: '手三阳 · 从手走头',
    junctionRule: '目外眦（瞳子髎）交接足少阳胆经',
    startAcupoint: '关冲（环指端）',
    endAcupoint: '丝竹空（眉梢）',
    yuanPoint: '阳池',
    fiveShuPoints: {
      jing: '关冲',
      xing: '液门',
      shu: '中渚',
      jingRiver: '支沟',
      he: '天井',
    },
    pathwayNodes: [
      {
        name: '关冲',
        location: '无名指末节尺侧指甲角旁',
        note: '三焦经井穴（金），承接手厥阴心包经气血',
      },
      {
        name: '阳池',
        location: '腕背侧远端横纹中指伸肌腱尺侧',
        note: '三焦经原穴，温阳通调三焦原气与津液',
      },
      {
        name: '外关',
        location: '腕背侧横纹上2寸尺桡骨间',
        note: '三焦经络穴，八脉交会通阳维，疏风和解表里',
      },
      {
        name: '支沟',
        location: '腕背侧横纹上3寸尺桡骨间',
        note: '三焦经经穴（火），宣通三焦气机、利胁通腑',
      },
      {
        name: '天井',
        location: '肘后尺骨鹰嘴直上1寸凹陷',
        note: '三焦经合穴（土），上肩入缺盆布膻中散络心包',
      },
      {
        name: '丝竹空',
        location: '面部眉梢凹陷处',
        note: '三焦经终穴，循耳系上出目外眦，交接足少阳胆经',
      },
    ],
    branchDetail: {
      zodiac: '猪',
      yinYangWuxing: '阴水',
      periodName: '人定',
      etymology: '《说文》：“亥，荄也。十月微阳起，接盛阴，象怀子咳咳之形。”',
      meaning: '十二地支第十二位，人定之时（21:00–23:00）。夜深万籁俱寂，阴气极盛而微阳潜伏萌动于根荄之中，宜百脉休养生息。',
    },
  },
  {
    id: 'zi',
    branch: '子',
    hoursLabel: '23-01',
    startHour: 23,
    endHour: 1,
    centerAngleDeg: 180,
    meridian: '足少阳胆经',
    shortMeridian: '胆经',
    flowOrder: 11,
    organYinYang: '胆阳',
    element: '木',
    elementDisplay: '木',
    tone: '角',
    stem: '甲',
    advice: '胆经当令 · 宜熟睡养一阳生发',
    shortAdvice: '宜熟睡养胆',
    detailNote: '一阳初生之时，胆气取决于睡，23点前入睡最利气血生发与次日清明。',
    fillColor: '#ECF4E6',
    activeFillColor: '#DCEBD1',
    accentTextColor: '#487534',
    acupointCount: 44,
    classicLength: '8尺',
    directionRule: '足三阳 · 从头走足',
    junctionRule: '足大趾三毛处交接足厥阴肝经',
    startAcupoint: '瞳子髎（目外眦）',
    endAcupoint: '足窍阴（足四趾端）',
    yuanPoint: '丘墟',
    fiveShuPoints: {
      jing: '足窍阴',
      xing: '侠溪',
      shu: '足临泣',
      jingRiver: '阳辅',
      he: '阳陵泉',
    },
    pathwayNodes: [
      {
        name: '瞳子髎',
        location: '目外眦外侧眶外缘凹陷',
        note: '胆经起穴，承接手少阳三焦经，上抵头角绕耳后',
      },
      {
        name: '风池',
        location: '项后枕骨下胸锁乳突肌与斜方肌间',
        note: '疏散少阳风热、清利头目，循颈入缺盆',
      },
      {
        name: '肩井',
        location: '第7颈椎与肩峰最外侧连线中点',
        note: '下胸中贯膈络肝属胆，循胁里出气街',
      },
      {
        name: '环跳',
        location: '臀部股骨大转子凸点与骶管裂孔外1/3',
        note: '胆经与膀胱经交会，绕毛际横入髀厌中',
      },
      {
        name: '阳陵泉',
        location: '小腿外侧腓骨小头前下方凹陷',
        note: '胆经合穴（土）兼筋会，疏肝利胆、舒筋活络',
      },
      {
        name: '足窍阴',
        location: '足第4趾末节外侧趾甲角旁',
        note: '胆经井穴（金），别跗上出大趾三毛处交接肝经',
      },
    ],
    branchDetail: {
      zodiac: '鼠',
      yinYangWuxing: '阳水',
      periodName: '夜半',
      etymology: '《说文》：“子，十一月阳气动，万物滋，入以为称。”《律书》：“子者，滋也。”',
      meaning: '十二地支之首，正北夜半（23:00–01:00）。阴极阳生、一阳初动于黄泉之下，象征万物孳生萌始，最宜熟睡涵养少阳生发之气。',
    },
  },
  {
    id: 'chou',
    branch: '丑',
    hoursLabel: '01-03',
    startHour: 1,
    endHour: 3,
    centerAngleDeg: 210,
    meridian: '足厥阴肝经',
    shortMeridian: '肝经',
    flowOrder: 12,
    organYinYang: '肝阴',
    element: '木',
    elementDisplay: '木',
    tone: '角',
    stem: '乙',
    advice: '肝经当令 · 宜深眠以养肝血',
    shortAdvice: '宜深眠养肝',
    detailNote: '人卧则血归于肝，凌晨深度睡眠有助于肝脏解毒与气血调达。',
    fillColor: '#EFF6EA',
    activeFillColor: '#DCEBD1',
    accentTextColor: '#487534',
    acupointCount: 14,
    classicLength: '6尺5寸',
    directionRule: '足三阴 · 从足走胸腹',
    junctionRule: '从肝别贯膈上注肺，复归手太阴肺经',
    startAcupoint: '大敦（足大趾）',
    endAcupoint: '期门（第六肋间）',
    yuanPoint: '太冲',
    fiveShuPoints: {
      jing: '大敦',
      xing: '行间',
      shu: '太冲',
      jingRiver: '中封',
      he: '曲泉',
    },
    pathwayNodes: [
      {
        name: '大敦',
        location: '足大趾末节外侧趾甲根角旁',
        note: '肝经井穴（木），承接足少阳胆经，起于大趾丛毛之际',
      },
      {
        name: '行间',
        location: '足背第1、2趾间趾蹼缘后方',
        note: '肝经荥穴（火），清泄肝火、调达下焦',
      },
      {
        name: '太冲',
        location: '足背第1、2跖骨结合部前方凹陷',
        note: '肝经原穴兼输穴，疏肝理气、藏血平肝核心穴',
      },
      {
        name: '中封',
        location: '内踝前下方胫骨前肌腱内侧缘',
        note: '肝经经穴（金），上踝八寸交出太阴之后',
      },
      {
        name: '曲泉',
        location: '膝内侧屈膝横纹头上方凹陷',
        note: '肝经合穴（水），循股阴入毛中环阴器抵少腹挟胃属肝络胆',
      },
      {
        name: '期门',
        location: '胸部第6肋间隙前正中线旁4寸',
        note: '肝之募穴，肝经终穴，复从肝别贯膈上注肺归手太阴肺经',
      },
    ],
    branchDetail: {
      zodiac: '牛',
      yinYangWuxing: '阴土',
      periodName: '鸡鸣',
      etymology: '《说文》：“丑，纽也。十二月万物动，用事。象手之形，日加丑亦举手时也。”',
      meaning: '十二地支第二位，鸡鸣之时（01:00–03:00）。寒凝之中生机系结待舒，犹农人黎明将起而举手劳作，此时深眠最利肝经藏血解毒。',
    },
  },
  {
    id: 'yin',
    branch: '寅',
    hoursLabel: '03-05',
    startHour: 3,
    endHour: 5,
    centerAngleDeg: 240,
    meridian: '手太阴肺经',
    shortMeridian: '肺经',
    flowOrder: 1,
    organYinYang: '肺阴',
    element: '金',
    elementDisplay: '金',
    tone: '商',
    stem: '辛',
    advice: '肺经当令 · 宜安睡朝百脉',
    shortAdvice: '宜深睡养肺',
    detailNote: '十二经脉流注之始，肺朝百脉输布气血，宜保持室内空气清新、安稳深睡。',
    fillColor: '#F3F1EC',
    activeFillColor: '#E6E2D8',
    accentTextColor: '#6D6557',
    acupointCount: 11,
    classicLength: '3尺5寸',
    directionRule: '手三阴 · 从胸走手',
    junctionRule: '食指端（列缺支脉）交接手阳明大肠经',
    startAcupoint: '中府（胸外上方）',
    endAcupoint: '少商（拇指端）',
    yuanPoint: '太渊',
    fiveShuPoints: {
      jing: '少商',
      xing: '鱼际',
      shu: '太渊',
      jingRiver: '经渠',
      he: '尺泽',
    },
    pathwayNodes: [
      {
        name: '中府',
        location: '胸前外上方第1肋间隙',
        note: '肺之募穴，十二经脉气血由此起于中焦、从肺系横出腋下',
      },
      {
        name: '尺泽',
        location: '肘横纹中肱二头肌腱桡侧凹陷',
        note: '肺经合穴（水），下肘中循臂内，清肺降逆',
      },
      {
        name: '孔最',
        location: '前臂掌面桡侧腕横纹上7寸',
        note: '肺经郄穴，宣肃肺气、清热止血',
      },
      {
        name: '列缺',
        location: '桡骨茎突上方腕横纹上1.5寸',
        note: '肺经络穴，八脉交会通任脉，支者直出次指端交大肠经',
      },
      {
        name: '太渊',
        location: '掌后腕横纹桡侧寸口动脉处',
        note: '肺经原穴、输穴兼八会之脉会，《脉经》寸口诊法主位',
      },
      {
        name: '少商',
        location: '拇指末节桡侧指甲角旁',
        note: '肺经井穴（木），手太阴终穴，表里交接手阳明大肠经',
      },
    ],
    branchDetail: {
      zodiac: '虎',
      yinYangWuxing: '阳木',
      periodName: '平旦',
      etymology: '《说文》：“寅，髌也。正月阳气动，去黄泉欲上出，阴尚强，象宀不达。”《律书》：“寅言万物始生螾然也。”',
      meaning: '十二地支第三位，平旦寅时（03:00–05:00）。新春建寅、天开地辟，亦是十二经脉肺经流注之起点，肺朝百脉将气血重新布散周身。',
    },
  },
  {
    id: 'mao',
    branch: '卯',
    hoursLabel: '05-07',
    startHour: 5,
    endHour: 7,
    centerAngleDeg: 270,
    meridian: '手阳明大肠经',
    shortMeridian: '大肠经',
    flowOrder: 2,
    organYinYang: '大肠阳',
    element: '金',
    elementDisplay: '金',
    tone: '商',
    stem: '庚',
    advice: '大肠经当令 · 宜早起饮温水排便',
    shortAdvice: '宜早起排浊',
    detailNote: '天门开而阳气升，起床后饮一杯温水有助大肠传导排浊。',
    fillColor: '#F5F3EE',
    activeFillColor: '#E6E2D8',
    accentTextColor: '#6D6557',
    acupointCount: 20,
    classicLength: '5尺',
    directionRule: '手三阳 · 从手走头',
    junctionRule: '鼻翼旁（迎香）交接足阳明胃经',
    startAcupoint: '商阳（食指端）',
    endAcupoint: '迎香（鼻翼旁）',
    yuanPoint: '合谷',
    fiveShuPoints: {
      jing: '商阳',
      xing: '二间',
      shu: '三间',
      jingRiver: '阳溪',
      he: '曲池',
    },
    pathwayNodes: [
      {
        name: '商阳',
        location: '食指末节桡侧指甲角旁',
        note: '大肠经井穴（金），承接手太阴肺经，起于大指次指之端',
      },
      {
        name: '合谷',
        location: '手背第1、2掌骨间（虎口）',
        note: '大肠经原穴，调和气血、“面口合谷收”总穴',
      },
      {
        name: '阳溪',
        location: '腕背横纹桡侧两筋间凹陷',
        note: '大肠经经穴（火），循臂上廉舒畅经气',
      },
      {
        name: '曲池',
        location: '肘横纹外侧端凹陷',
        note: '大肠经合穴（土），清热和肠、疏通阳明经气',
      },
      {
        name: '肩髃',
        location: '肩峰端下缘三角肌上部凹陷',
        note: '上肩出髃骨前廉，入缺盆络肺下膈属大肠',
      },
      {
        name: '迎香',
        location: '鼻翼外缘中点旁鼻唇沟中',
        note: '大肠经终穴，上挟鼻孔，头面交接足阳明胃经',
      },
    ],
    branchDetail: {
      zodiac: '兔',
      yinYangWuxing: '阴木',
      periodName: '日出',
      etymology: '《说文》：“卯，冒也。二月万物冒地而出，象开门之形，故二月为天门。”',
      meaning: '十二地支第四位，正东日出（05:00–07:00）。太阳初升、天门开启，草木破土而出，人体阳气外达、大肠经传导排浊。',
    },
  },
  {
    id: 'chen',
    branch: '辰',
    hoursLabel: '07-09',
    startHour: 7,
    endHour: 9,
    centerAngleDeg: 300,
    meridian: '足阳明胃经',
    shortMeridian: '胃经',
    flowOrder: 3,
    organYinYang: '胃阳',
    element: '土',
    elementDisplay: '土',
    tone: '宫',
    stem: '戊',
    advice: '胃经当令 · 宜温热营养早餐',
    shortAdvice: '宜温热早餐',
    detailNote: '胃经多气多血，此时阳气充盈脾胃，按时吃温热早餐最易消化吸收。',
    fillColor: '#F8F0E3',
    activeFillColor: '#F1E2CA',
    accentTextColor: '#8E622B',
    acupointCount: 45,
    classicLength: '8尺',
    directionRule: '足三阳 · 从头走足',
    junctionRule: '足大趾端（跗上支脉）交接足太阴脾经',
    startAcupoint: '承泣（眶下缘）',
    endAcupoint: '厉兑（足二趾端）',
    yuanPoint: '冲阳',
    fiveShuPoints: {
      jing: '厉兑',
      xing: '内庭',
      shu: '陷谷',
      jingRiver: '解溪',
      he: '足三里',
    },
    pathwayNodes: [
      {
        name: '承泣',
        location: '面部瞳孔直下眶下缘上方',
        note: '胃经起穴，起于鼻交頞中，下行入上齿、环唇夹口',
      },
      {
        name: '颊车',
        location: '下颌角前上方咬肌隆起处',
        note: '经气下行颈部人迎动脉，入缺盆下膈属胃络脾',
      },
      {
        name: '天枢',
        location: '脐中旁开2寸',
        note: '大肠之募穴，循腹里气冲，斡旋中焦升降',
      },
      {
        name: '梁丘',
        location: '髌骨外上缘上2寸',
        note: '胃经郄穴，下髀关抵伏兔，理胃和中',
      },
      {
        name: '足三里',
        location: '小腿外侧犊鼻下3寸',
        note: '胃经合穴兼下合穴，多气多血，健运脾胃第一要穴',
      },
      {
        name: '厉兑',
        location: '足第2趾末节外侧趾甲角旁',
        note: '胃经井穴（金），支者入大趾端交接足太阴脾经',
      },
    ],
    branchDetail: {
      zodiac: '龙',
      yinYangWuxing: '阳土',
      periodName: '食时',
      etymology: '《说文》：“辰，震也。三月阳气动，雷电振，民农时也，物皆生。”',
      meaning: '十二地支第五位，食时辰时（07:00–09:00）。春雷震动、万象蓬勃伸张，胃经多气多血当令，此时进温热早餐最易化生后天水谷精气。',
    },
  },
  {
    id: 'si',
    branch: '巳',
    hoursLabel: '09-11',
    startHour: 9,
    endHour: 11,
    centerAngleDeg: 330,
    meridian: '足太阴脾经',
    shortMeridian: '脾经',
    flowOrder: 4,
    organYinYang: '脾阴',
    element: '土',
    elementDisplay: '土',
    tone: '宫',
    stem: '己',
    advice: '脾经当令 · 宜专注高效工作',
    shortAdvice: '宜专注工作',
    detailNote: '脾主运化升清，上午头脑清明、精力集中，适合处理重要思考任务。',
    fillColor: '#F9F2E7',
    activeFillColor: '#F1E2CA',
    accentTextColor: '#8E622B',
    acupointCount: 21,
    classicLength: '6尺5寸',
    directionRule: '足三阴 · 从足走胸腹',
    junctionRule: '心中（胸中支脉）交接手少阴心经',
    startAcupoint: '隐白（足大趾）',
    endAcupoint: '大包（腋中线）',
    yuanPoint: '太白',
    fiveShuPoints: {
      jing: '隐白',
      xing: '大都',
      shu: '太白',
      jingRiver: '商丘',
      he: '阴陵泉',
    },
    pathwayNodes: [
      {
        name: '隐白',
        location: '足大趾末节内侧趾甲角旁',
        note: '脾经井穴（木），承接足阳明胃经，启脾统血之气',
      },
      {
        name: '太白',
        location: '足内侧第1跖骨小头后下方',
        note: '脾经原穴兼输穴，健脾益气、运化水谷',
      },
      {
        name: '三阴交',
        location: '内踝尖上3寸胫骨内侧面后缘',
        note: '肝脾肾三阴交会，调和气血、滋阴健脾要穴',
      },
      {
        name: '阴陵泉',
        location: '小腿内侧胫骨内侧髁下缘凹陷',
        note: '脾经合穴（水），入腹属脾络胃，健脾渗湿',
      },
      {
        name: '血海',
        location: '大腿内侧髌底内侧端上2寸',
        note: '调和脾血、活血养血，上膈挟咽连舌本',
      },
      {
        name: '大包',
        location: '侧胸腋中线上第6肋间隙',
        note: '脾之大络，支者复从胃别上膈注心中交手少阴心经',
      },
    ],
    branchDetail: {
      zodiac: '蛇',
      yinYangWuxing: '阴火',
      periodName: '隅中',
      etymology: '《说文》：“巳，已也。四月阳气已出，阴气已藏，万物见，成文章。”',
      meaning: '十二地支第六位，隅中巳时（09:00–11:00）。纯阳已显、草木华实初成文章，脾主运化升清、滋养头脑，为全天精力最清明时段。',
    },
  },
];

export const SHICHEN_LIST: ShichenInfo[] = RAW_SHICHEN_LIST.map((item) => {
  const full = MERIDIAN_ALL_ACUPOINTS[item.id] ?? item.pathwayNodes;
  return {
    ...item,
    acupointCount: full.length,
    allAcupoints: full,
  };
});

// 计算某经脉在当前时刻的气血循行状态及《灵枢·五十营》周流刻度
export function getMeridianCirculationStatus(
  now: Date,
  shichen: ShichenInfo,
): MeridianCirculationStatus {
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  const nowHourFloat = h + m / 60 + s / 3600;

  let isCurrent = false;
  let elapsedHours = 0;
  if (shichen.id === 'zi') {
    isCurrent = h >= 23 || h < 1;
    if (isCurrent) {
      elapsedHours = h >= 23 ? nowHourFloat - 23 : nowHourFloat + 1;
    }
  } else {
    isCurrent = h >= shichen.startHour && h < shichen.endHour;
    if (isCurrent) {
      elapsedHours = nowHourFloat - shichen.startHour;
    }
  }

  const progressRatio = isCurrent
    ? Math.max(0, Math.min(0.9999, elapsedHours / 2))
    : 0;
  const elapsedMinutes = isCurrent ? Math.floor(elapsedHours * 60) : 0;
  const remainingMinutes = isCurrent ? Math.max(0, 120 - elapsedMinutes) : 0;

  const nowMinutes = h * 60 + m;
  const startMinutes = shichen.startHour * 60;
  const minutesUntilStart = isCurrent
    ? 0
    : (startMinutes - nowMinutes + 1440) % 1440;

  const nodes = shichen.pathwayNodes;
  const currentNodeIndex = isCurrent
    ? Math.min(nodes.length - 1, Math.floor(progressRatio * nodes.length))
    : 0;
  const currentNode = nodes[currentNodeIndex];
  const nextNode =
    currentNodeIndex + 1 < nodes.length ? nodes[currentNodeIndex + 1] : null;

  const fullList =
    shichen.allAcupoints && shichen.allAcupoints.length > 0
      ? shichen.allAcupoints
      : nodes;
  const currentAcupointIndex = isCurrent
    ? Math.min(fullList.length - 1, Math.floor(progressRatio * fullList.length))
    : 0;
  const currentAcupoint = fullList[currentAcupointIndex];
  const nextAcupoint =
    currentAcupointIndex + 1 < fullList.length
      ? fullList[currentAcupointIndex + 1]
      : null;

  // 自寅时初(03:00 手太阴肺经)起算一昼夜五十营周流
  const hoursSinceYin = ((h - 3 + 24) % 24) + m / 60 + s / 3600;
  const dayRatio = hoursSinceYin / 24;
  const cyclesExact = dayRatio * 50;
  const cycleNumber = Math.min(50, Math.floor(cyclesExact) + 1);
  const cycleProgressPct = Math.round((cyclesExact % 1) * 100);
  const breaths = Math.round(dayRatio * 13500);
  const zhang = Number((dayRatio * 810).toFixed(1));

  return {
    isCurrent,
    progressRatio,
    elapsedMinutes,
    remainingMinutes,
    minutesUntilStart,
    currentNodeIndex,
    currentNode,
    nextNode,
    currentAcupointIndex,
    currentAcupoint,
    nextAcupoint,
    totalAcupoints: fullList.length,
    wushiYing: {
      cycleNumber,
      cycleProgressPct,
      breaths,
      zhang,
    },
  };
}

// 五行五音详解（《黄帝内经·素问·阴阳应象大论》《灵枢·五音五味》）
export const FIVE_ELEMENTS_DETAIL: Record<
  string,
  {
    title: string;
    organ: string;
    toneDesc: string;
    character: string;
    shengKe: string;
    therapy: string;
  }
> = {
  金: {
    title: '五行属金 · 五音为商',
    organ: '肺（魄）与大肠 · 司呼吸皮毛',
    toneDesc: '商音铿锵清肃，入肺经，能助宣发肃降、收敛神气。',
    character: '《尚书》“金曰从革”，主清肃、收敛、通调水道。',
    shengKe: '土生金，金生水；火克金，金克木。',
    therapy: '寅卯时金气当令，宜深呼吸吐纳、早起温饮通调大肠。',
  },
  木: {
    title: '五行属木 · 五音为角',
    organ: '肝（魂）与胆 · 司疏泄筋膜',
    toneDesc: '角音清越条达，如春木萌发，入肝胆经，可解郁疏肝。',
    character: '《尚书》“木曰曲直”，主生发、条达、舒展气机。',
    shengKe: '水生木，木生火；金克木，木克土。',
    therapy: '子丑时木气初生，23点前熟睡最能涵养肝血与一阳生发。',
  },
  水: {
    title: '五行属水 · 五音为羽',
    organ: '肾（志）与膀胱 · 司藏精气化',
    toneDesc: '羽音澄澈沉静，如流水润下，入肾经，可滋阴潜阳安志。',
    character: '《尚书》“水曰润下”，主寒凉、闭藏、滋润下焦。',
    shengKe: '金生水，水生木；土克水，水克火。',
    therapy: '申酉时津液输布与藏精之时，宜适度补水、晚间静养固精。',
  },
  '水*': {
    title: '配属水宫 · 五音为羽（相火归水）',
    organ: '心包与三焦 · 君火之使、决渎之官',
    toneDesc: '亥戌夜深阴盛，以沉静羽音调和心包与三焦相火，导阳入阴。',
    character: '心包、三焦本属相火，在子午流注晚间纳于水羽之宫以助安眠。',
    shengKe: '水火既济，相火潜藏于下焦肾水之中。',
    therapy: '戌亥时宜散步舒怀、温水泡脚，使心肾相交、神安入寝。',
  },
  火: {
    title: '五行属火 · 五音为徵',
    organ: '心（神）与小肠 · 司血脉神明',
    toneDesc: '徵音明朗欢畅，入心经，能振奋阳气、通畅血脉。',
    character: '《尚书》“火曰炎上”，主温热、升腾、光明神明。',
    shengKe: '木生火，火生土；水克火，火克金。',
    therapy: '午未时心火正旺，宜午间静坐小憩以防心火过亢，温水助小肠受盛。',
  },
  土: {
    title: '五行属土 · 五音为宫',
    organ: '脾（意）与胃 · 后天之本、气血生化之源',
    toneDesc: '宫音浑厚中和，如大地载物，入脾胃，能健脾和中、助运化。',
    character: '《尚书》“土爰稼穑”，主生化、承载、受纳运化水谷。',
    shengKe: '火生土，土生金；木克土，土克水。',
    therapy: '辰巳时脾胃运化最旺，宜食温热早餐、专注思虑而勿过劳。',
  },
};

// 先天八卦（伏羲八卦 · 先天为体：乾南坤北，离东坎西）
export const XIANTIAN_BAGUA_LIST: BaguaInfo[] = [
  {
    name: '乾',
    trigram: '☰',
    direction: '南',
    xiantianNumber: '一',
    centerAngleDeg: 0,
    wuxing: '金',
    nature: '天 · 至健纯阳',
    meaning: '先天八卦第一卦，位正南，三阳纯全，象天之健运不息，为先天万象生发之宗。',
  },
  {
    name: '巽',
    trigram: '☴',
    direction: '西南',
    xiantianNumber: '五',
    centerAngleDeg: 45,
    wuxing: '木',
    nature: '风 · 一阴始入',
    meaning: '先天八卦第五卦，位西南，顺阴气初生而入，象风之无孔不入、齐物柔顺。',
  },
  {
    name: '坎',
    trigram: '☵',
    direction: '西',
    xiantianNumber: '六',
    centerAngleDeg: 90,
    wuxing: '水',
    nature: '水 · 阳陷阴中',
    meaning: '先天八卦第六卦，位正西，外阴内阳，象日月之月、江河润下，与东离日相望。',
  },
  {
    name: '艮',
    trigram: '☶',
    direction: '西北',
    xiantianNumber: '七',
    centerAngleDeg: 135,
    wuxing: '土',
    nature: '山 · 一阳止极',
    meaning: '先天八卦第七卦，位西北，一阳居上而下阴厚重，象山之笃实静止、万物归藏。',
  },
  {
    name: '坤',
    trigram: '☷',
    direction: '北',
    xiantianNumber: '八',
    centerAngleDeg: 180,
    wuxing: '土',
    nature: '地 · 至顺纯阴',
    meaning: '先天八卦第八卦，位正北，三阴纯顺，象大地厚德载物、含弘光大，与南乾天地定位。',
  },
  {
    name: '震',
    trigram: '☳',
    direction: '东北',
    xiantianNumber: '四',
    centerAngleDeg: 225,
    wuxing: '木',
    nature: '雷 · 一阳初动',
    meaning: '先天八卦第四卦，位东北，一阳生于二阴之下，象春雷动地、阳气自北而东渐盛。',
  },
  {
    name: '离',
    trigram: '☲',
    direction: '东',
    xiantianNumber: '三',
    centerAngleDeg: 270,
    wuxing: '火',
    nature: '火 · 阴丽阳外',
    meaning: '先天八卦第三卦，位正东，外阳内阴，象旭日东升光明普照，与西坎水火不相射。',
  },
  {
    name: '兑',
    trigram: '☱',
    direction: '东南',
    xiantianNumber: '二',
    centerAngleDeg: 315,
    wuxing: '金',
    nature: '泽 · 欣悦润物',
    meaning: '先天八卦第二卦，位东南，上阴下二阳，象川泽停水润泽万物，山泽通气。',
  },
];

// 后天八卦方位（文王八卦 · 后天为用，8等分，每卦45°）
export const BAGUA_LIST: BaguaInfo[] = [
  {
    name: '离',
    trigram: '☲',
    direction: '南',
    centerAngleDeg: 0,
    luoshuNumber: '九',
    wuxing: '火',
    nature: '火 · 明丽文明',
    mountains3: '丙、午、丁',
    meaning: '后天正南朱雀位，洛书九紫火，一卦管丙午丁三山。主光明礼教、人体心目血脉。',
  },
  {
    name: '坤',
    trigram: '☷',
    direction: '西南',
    centerAngleDeg: 45,
    luoshuNumber: '二',
    wuxing: '土',
    nature: '地 · 柔顺承载',
    mountains3: '未、坤、申',
    meaning: '后天西南位，洛书二黑土，一卦管未坤申三山。主老母厚土、包容育物，人体脾腹。',
  },
  {
    name: '兑',
    trigram: '☱',
    direction: '西',
    centerAngleDeg: 90,
    luoshuNumber: '七',
    wuxing: '金',
    nature: '泽 · 秋收悦言',
    mountains3: '庚、酉、辛',
    meaning: '后天正西白虎位，洛书七赤金，一卦管庚酉辛三山。主少女口舌金石，人体肺口。',
  },
  {
    name: '乾',
    trigram: '☰',
    direction: '西北',
    centerAngleDeg: 135,
    luoshuNumber: '六',
    wuxing: '金',
    nature: '天 · 尊刚统领',
    mountains3: '戌、乾、亥',
    meaning: '后天西北天门位，洛书六白金，一卦管戌乾亥三山。主老父贵显刚健，人体头首肺腑。',
  },
  {
    name: '坎',
    trigram: '☵',
    direction: '北',
    centerAngleDeg: 180,
    luoshuNumber: '一',
    wuxing: '水',
    nature: '水 · 幽深智谋',
    mountains3: '壬、子、癸',
    meaning: '后天正北玄武位，洛书一白水，一卦管壬子癸三山。主中男智慧润下，人体肾耳血水。',
  },
  {
    name: '艮',
    trigram: '☶',
    direction: '东北',
    centerAngleDeg: 225,
    luoshuNumber: '八',
    wuxing: '土',
    nature: '山 · 笃止蓄势',
    mountains3: '丑、艮、寅',
    meaning: '后天东北鬼门/生门位，洛书八白土，一卦管丑艮寅三山。主少男成终成始，人体手背脾胃。',
  },
  {
    name: '震',
    trigram: '☳',
    direction: '东',
    centerAngleDeg: 270,
    luoshuNumber: '三',
    wuxing: '木',
    nature: '雷 · 奋发启生',
    mountains3: '甲、卯、乙',
    meaning: '后天正东青龙位，洛书三碧木，一卦管甲卯乙三山。主长男震动生发，人体肝足筋脉。',
  },
  {
    name: '巽',
    trigram: '☴',
    direction: '东南',
    centerAngleDeg: 315,
    luoshuNumber: '四',
    wuxing: '木',
    nature: '风 · 齐顺文昌',
    mountains3: '辰、巽、巳',
    meaning: '后天东南地户位，洛书四绿木，一卦管辰巽巳三山。主长女文昌入风，人体股肱胆气。',
  },
];

// 地盘正针 · 二十四山向（每山15°，纳甲净阴净阳：阳山红字12座 / 阴山墨字12座）
export const TWENTY_FOUR_MOUNTAINS: MountainInfo[] = [
  {name: '午', centerAngleDeg: 0, yinYang: '阳', category: '地支', bagua: '离', naJia: '离纳壬寅午戌', bearingDeg: 180, meaning: '正南正火阳山，离宫主山，阳龙立阳向宜配寅午戌或净阳山水。'},
  {name: '丁', centerAngleDeg: 15, yinYang: '阴', category: '天干', bagua: '离', naJia: '兑纳丁巳酉丑', bearingDeg: 195, meaning: '离宫阴干，号“南极寿星”，纳归兑金阴龙，宜配丁巳酉丑阴向。'},
  {name: '未', centerAngleDeg: 30, yinYang: '阴', category: '地支', bagua: '坤', naJia: '震纳庚亥卯未', bearingDeg: 210, meaning: '坤宫阴支（木库），纳归震木阴龙，主田宅蓄积，宜配亥卯未阴向。'},
  {name: '坤', centerAngleDeg: 45, yinYang: '阳', category: '四维', bagua: '坤', naJia: '坤纳乙', bearingDeg: 225, meaning: '西南四维阳卦山，坤母厚土，与乙木同宗净阳，主包容载福。'},
  {name: '申', centerAngleDeg: 60, yinYang: '阳', category: '地支', bagua: '坤', naJia: '坎纳癸申子辰', bearingDeg: 240, meaning: '坤宫阳支（水长生），纳归坎水阳龙，号“传送”，与申子辰合局。'},
  {name: '庚', centerAngleDeg: 75, yinYang: '阴', category: '天干', bagua: '兑', naJia: '震纳庚亥卯未', bearingDeg: 255, meaning: '兑宫阴干，纳归震木阴龙，刚健肃清，宜配净阴山向。'},
  {name: '酉', centerAngleDeg: 90, yinYang: '阴', category: '地支', bagua: '兑', naJia: '兑纳丁巳酉丑', bearingDeg: 270, meaning: '正西兑宫主山，阴金帝旺，纳归兑阴，与巳酉丑三合金局。'},
  {name: '辛', centerAngleDeg: 105, yinYang: '阴', category: '天干', bagua: '兑', naJia: '巽纳辛', bearingDeg: 285, meaning: '兑宫阴干，纳归巽阴，号“阴金”，清润雅洁，利文秀。'},
  {name: '戌', centerAngleDeg: 120, yinYang: '阳', category: '地支', bagua: '乾', naJia: '离纳壬寅午戌', bearingDeg: 300, meaning: '乾宫阳支（火库），纳归离阳，号“天魁”，主威仪守库。'},
  {name: '乾', centerAngleDeg: 135, yinYang: '阳', category: '四维', bagua: '乾', naJia: '乾纳甲', bearingDeg: 315, meaning: '西北四维纯阳大卦，尊为“天门”，与甲干同属净阳，主贵气。'},
  {name: '亥', centerAngleDeg: 150, yinYang: '阴', category: '地支', bagua: '乾', naJia: '震纳庚亥卯未', bearingDeg: 330, meaning: '乾宫阴支（木长生），纳归震阴，号“登明”，与亥卯未三合木局。'},
  {name: '壬', centerAngleDeg: 165, yinYang: '阳', category: '天干', bagua: '坎', naJia: '离纳壬寅午戌', bearingDeg: 345, meaning: '坎宫阳干，纳归离阳，通水火之机，主文武兼资。'},
  {name: '子', centerAngleDeg: 180, yinYang: '阳', category: '地支', bagua: '坎', naJia: '坎纳癸申子辰', bearingDeg: 0, meaning: '正北坎宫主山（周天0°），纯水阳山，一阳初生之基。'},
  {name: '癸', centerAngleDeg: 195, yinYang: '阳', category: '天干', bagua: '坎', naJia: '坎纳癸申子辰', bearingDeg: 15, meaning: '坎宫阳干，号“天藏”，纳归坎阳，与申子辰同属净阳水局。'},
  {name: '丑', centerAngleDeg: 210, yinYang: '阴', category: '地支', bagua: '艮', naJia: '兑纳丁巳酉丑', bearingDeg: 30, meaning: '艮宫阴支（金库），纳归兑阴，与巳酉丑三合金局，主蓄财。'},
  {name: '艮', centerAngleDeg: 225, yinYang: '阴', category: '四维', bagua: '艮', naJia: '艮纳丙', bearingDeg: 45, meaning: '东北四维山，与丙干同归净阴，号“生门少男”，主丁旺田产。'},
  {name: '寅', centerAngleDeg: 240, yinYang: '阳', category: '地支', bagua: '艮', naJia: '离纳壬寅午戌', bearingDeg: 60, meaning: '艮宫阳支（火长生），纳归离阳，号“功曹”，主官禄文昌。'},
  {name: '甲', centerAngleDeg: 255, yinYang: '阳', category: '天干', bagua: '震', naJia: '乾纳甲', bearingDeg: 75, meaning: '震宫阳干（天干之首），纳归乾阳，主木气昌盛、生机勃发。'},
  {name: '卯', centerAngleDeg: 270, yinYang: '阴', category: '地支', bagua: '震', naJia: '震纳庚亥卯未', bearingDeg: 90, meaning: '正东震宫主山，阴木帝旺，与亥卯未三合，主文秀清贵。'},
  {name: '乙', centerAngleDeg: 285, yinYang: '阳', category: '天干', bagua: '震', naJia: '坤纳乙', bearingDeg: 105, meaning: '震宫阳干，纳归坤阳，号“奇门日奇”，主柔顺茂盛。'},
  {name: '辰', centerAngleDeg: 300, yinYang: '阳', category: '地支', bagua: '巽', naJia: '坎纳癸申子辰', bearingDeg: 120, meaning: '巽宫阳支（水库），纳归坎阳，号“天罡”，与申子辰合局。'},
  {name: '巽', centerAngleDeg: 315, yinYang: '阴', category: '四维', bagua: '巽', naJia: '巽纳辛', bearingDeg: 135, meaning: '东南四维山，尊为“地户”，与辛干同归净阴，主科甲文章。'},
  {name: '巳', centerAngleDeg: 330, yinYang: '阴', category: '地支', bagua: '巽', naJia: '兑纳丁巳酉丑', bearingDeg: 150, meaning: '巽宫阴支（金长生），纳归兑阴，号“太乙”，与巳酉丑合局。'},
  {name: '丙', centerAngleDeg: 345, yinYang: '阴', category: '天干', bagua: '离', naJia: '艮纳丙', bearingDeg: 165, meaning: '离宫阴干，纳归艮阴，号“天威”，光明威严而能静守。'},
];

// 二十四节气应天时环（子为冬至、卯为春分、午为夏至、酉为秋分，每节15°）
export const TWENTY_FOUR_SOLAR_TERMS: SolarTermInfo[] = [
  {name: '夏至', centerAngleDeg: 0, season: '夏', mountain: '午', sunLongitude: '90°', phenology: '鹿角解 · 蜩始鸣 · 半夏生', healthTip: '阳极阴生，忌贪凉冷饮，宜清心静养护心阳。'},
  {name: '小暑', centerAngleDeg: 15, season: '夏', mountain: '丁', sunLongitude: '105°', phenology: '温风至 · 蟋蟀居宇 · 鹰始鸷', healthTip: '暑气渐蒸，宜清暑益气、护脾胃勿过食生冷。'},
  {name: '大暑', centerAngleDeg: 30, season: '夏', mountain: '未', sunLongitude: '120°', phenology: '腐草为萤 · 土润溽暑 · 大雨时行', healthTip: '湿热交蒸，宜饮温淡茶饮祛暑湿，静以养心。'},
  {name: '立秋', centerAngleDeg: 45, season: '秋', mountain: '坤', sunLongitude: '135°', phenology: '凉风至 · 白露生 · 寒蝉鸣', healthTip: '阳消阴长之始，早卧早起以顺秋气收敛。'},
  {name: '处暑', centerAngleDeg: 60, season: '秋', mountain: '申', sunLongitude: '150°', phenology: '鹰乃祭鸟 · 天地始肃 · 禾乃登', healthTip: '暑气渐止而秋燥初显，宜滋阴润肺防秋乏。'},
  {name: '白露', centerAngleDeg: 75, season: '秋', mountain: '庚', sunLongitude: '165°', phenology: '鸿雁来 · 玄鸟归 · 群鸟养羞', healthTip: '昼夜温差拉大，露重不露身，宜护足暖胃。'},
  {name: '秋分', centerAngleDeg: 90, season: '秋', mountain: '酉', sunLongitude: '180°', phenology: '雷始收声 · 蛰虫坯户 · 水始涸', healthTip: '昼夜均分，重阴阳平秘，宜温润饮食养肺阴。'},
  {name: '寒露', centerAngleDeg: 105, season: '秋', mountain: '辛', sunLongitude: '195°', phenology: '鸿雁来宾 · 雀入大水为蛤 · 菊有黄华', healthTip: '寒气渐起，“寒露脚不露”，宜温足润燥。'},
  {name: '霜降', centerAngleDeg: 120, season: '秋', mountain: '戌', sunLongitude: '210°', phenology: '豺乃祭兽 · 草木黄落 · 蛰虫咸俯', healthTip: '深秋重调脾胃以备冬藏，宜温补平缓。'},
  {name: '立冬', centerAngleDeg: 135, season: '冬', mountain: '乾', sunLongitude: '225°', phenology: '水始冰 · 地始冻 · 雉入大水为蜃', healthTip: '冬季闭藏之始，早睡晚起待日光，保阴潜阳。'},
  {name: '小雪', centerAngleDeg: 150, season: '冬', mountain: '亥', sunLongitude: '240°', phenology: '虹藏不见 · 天气上升地气下降 · 闭塞而成冬', healthTip: '阳潜阴闭，宜晒背温肾、清淡温补防内燥。'},
  {name: '大雪', centerAngleDeg: 165, season: '冬', mountain: '壬', sunLongitude: '255°', phenology: '鹖鴠不鸣 · 虎始交 · 荔挺出', healthTip: '仲冬严寒，护头颈与足心，温水泡脚助肾阳。'},
  {name: '冬至', centerAngleDeg: 180, season: '冬', mountain: '子', sunLongitude: '270°', phenology: '蚯蚓结 · 麋角解 · 水泉动', healthTip: '阴极一阳初生，宜静养少耗精，顺应一阳来复。'},
  {name: '小寒', centerAngleDeg: 195, season: '冬', mountain: '癸', sunLongitude: '285°', phenology: '雁北乡 · 鹊始巢 · 雉始雊', healthTip: '岁末最寒之时，重固护肾精，防寒邪侵袭。'},
  {name: '大寒', centerAngleDeg: 210, season: '冬', mountain: '丑', sunLongitude: '300°', phenology: '鸡乳 · 征鸟厉疾 · 水泽腹坚', healthTip: '冬末春交，宜温肾健脾，静候立春阳气升发。'},
  {name: '立春', centerAngleDeg: 225, season: '春', mountain: '艮', sunLongitude: '315°', phenology: '东风解冻 · 蛰虫始振 · 鱼陟负冰', healthTip: '阳气初升，宜晚睡早起、散步梳头助肝气生发。'},
  {name: '雨水', centerAngleDeg: 240, season: '春', mountain: '寅', sunLongitude: '330°', phenology: '獭祭鱼 · 鸿雁来 · 草木萌动', healthTip: '春雨润物而余寒未尽，下厚上薄，省酸增甘养脾。'},
  {name: '惊蛰', centerAngleDeg: 255, season: '春', mountain: '甲', sunLongitude: '345°', phenology: '桃始华 · 仓庚鸣 · 鹰化为鸠', healthTip: '春雷惊蛰，肝阳易亢，宜舒畅情志少郁怒。'},
  {name: '春分', centerAngleDeg: 270, season: '春', mountain: '卯', sunLongitude: '0°', phenology: '玄鸟至 · 雷乃发声 · 始电', healthTip: '昼夜平分，木火渐旺，重肝脾调和、饮食平淡。'},
  {name: '清明', centerAngleDeg: 285, season: '春', mountain: '乙', sunLongitude: '15°', phenology: '桐始华 · 田鼠化为鴽 · 虹始见', healthTip: '清气上升，宜踏青舒肝，忌过食发物助肝风。'},
  {name: '谷雨', centerAngleDeg: 300, season: '春', mountain: '辰', sunLongitude: '30°', phenology: '萍始生 · 鸣鸠拂其羽 · 戴胜降于桑', healthTip: '春末湿气渐增，宜健脾祛湿，防春困伤脾。'},
  {name: '立夏', centerAngleDeg: 315, season: '夏', mountain: '巽', sunLongitude: '45°', phenology: '蝼蝈鸣 · 蚯蚓出 · 王瓜生', healthTip: '夏季养长之始，重养心神，午间适当小憩。'},
  {name: '小满', centerAngleDeg: 330, season: '夏', mountain: '巳', sunLongitude: '60°', phenology: '苦菜秀 · 靡草死 · 麦秋至', healthTip: '湿热初显，宜清利湿热、多食清淡时蔬瓜果。'},
  {name: '芒种', centerAngleDeg: 345, season: '夏', mountain: '丙', sunLongitude: '75°', phenology: '螳螂生 · 鵙始鸣 · 反舌无声', healthTip: '仲夏溽湿，防暑湿困脾，晚睡早起避午晒。'},
];

export const CITY_PRESETS: CityPreset[] = [
  {name: '北京', longitude: 116.4, latitude: 39.9},
  {name: '上海', longitude: 121.47, latitude: 31.23},
  {name: '广州', longitude: 113.26, latitude: 23.13},
  {name: '成都', longitude: 104.06, latitude: 30.57},
  {name: '杭州', longitude: 120.15, latitude: 30.28},
  {name: '西安', longitude: 108.94, latitude: 34.34},
  {name: '哈尔滨', longitude: 126.64, latitude: 45.8},
  {name: '乌鲁木齐', longitude: 87.62, latitude: 43.83},
];

export const DEFAULT_ALARMS: MeridianAlarm[] = [
  {
    id: 'default-zi',
    time: '23:00',
    shichenId: 'zi',
    label: '胆经 · 准备入睡',
    enabled: true,
    repeatDays: [0, 1, 2, 3, 4, 5, 6],
    soundType: 'wuyin',
  },
  {
    id: 'default-chen',
    time: '07:00',
    shichenId: 'chen',
    label: '胃经 · 温热早餐',
    enabled: false,
    repeatDays: [1, 2, 3, 4, 5],
    soundType: 'chime',
  },
];

export function getTrueSolarDate(baseDate: Date, longitude: number): Date {
  const startOfYear = new Date(baseDate.getFullYear(), 0, 0);
  const diff = baseDate.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const b = ((2 * Math.PI) / 365) * (dayOfYear - 81);
  const equationOfTimeMin =
    9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const longitudeOffsetMin = (longitude - 120) * 4;
  const totalOffsetMs = (longitudeOffsetMin + equationOfTimeMin) * 60 * 1000;
  return new Date(baseDate.getTime() + totalOffsetMs);
}

export function getShichenByHour(
  hour: number,
  list: ShichenInfo[] = SHICHEN_LIST,
): ShichenInfo {
  const normalizedHour = ((hour % 24) + 24) % 24;
  if (normalizedHour >= 23 || normalizedHour < 1) {
    return list.find((s) => s.id === 'zi') ?? list[0];
  }
  const found = list.find(
    (s) => s.id !== 'zi' && normalizedHour >= s.startHour && normalizedHour < s.endHour,
  );
  return found ?? list[0];
}

export function getShichenByTimeStr(
  timeStr: string,
  list: ShichenInfo[] = SHICHEN_LIST,
): ShichenInfo {
  const [hStr] = timeStr.split(':');
  const h = Number.parseInt(hStr, 10);
  return getShichenByHour(Number.isNaN(h) ? 0 : h, list);
}

export function timeStrToAngleDeg(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number.parseInt(hStr, 10) || 0;
  const m = Number.parseInt(mStr, 10) || 0;
  const totalHours = h + m / 60;
  return ((totalHours - 12) * 15 + 360) % 360;
}

export function dateToAngleDeg(date: Date): number {
  const h =
    date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  return ((h - 12) * 15 + 360) % 360;
}

export function formatTimeHHMMSS(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function formatTimeHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getNextAlarm(
  alarms: MeridianAlarm[],
  now: Date,
): {alarm: MeridianAlarm; diffMinutes: number} | null {
  const enabledAlarms = alarms.filter((a) => a.enabled);
  if (enabledAlarms.length === 0) return null;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const todayDay = now.getDay();

  let best: {alarm: MeridianAlarm; diffMinutes: number} | null = null;

  for (const alarm of enabledAlarms) {
    const [hStr, mStr] = alarm.time.split(':');
    const targetMinutes =
      (Number.parseInt(hStr, 10) || 0) * 60 +
      (Number.parseInt(mStr, 10) || 0);

    for (let dayOffset = 0; dayOffset <= 7; dayOffset++) {
      const checkDay = (todayDay + dayOffset) % 7;
      if (
        alarm.repeatDays.length > 0 &&
        !alarm.repeatDays.includes(checkDay)
      ) {
        continue;
      }
      const delta = dayOffset * 1440 + (targetMinutes - nowMinutes);
      if (delta > 0) {
        if (!best || delta < best.diffMinutes) {
          best = {alarm, diffMinutes: delta};
        }
        break;
      }
    }
  }

  return best;
}

export function describeWeatherCode(code: number): string {
  if (code === 0) return '晴';
  if (code === 1) return '晴间少云';
  if (code === 2) return '多云';
  if (code === 3) return '阴';
  if (code === 45 || code === 48) return '雾';
  if (code >= 51 && code <= 55) return '细雨';
  if (code >= 56 && code <= 57) return '冻雨';
  if (code >= 61 && code <= 63) return '小到中雨';
  if (code >= 65 && code <= 67) return '大雨';
  if (code >= 71 && code <= 77) return '降雪';
  if (code >= 80 && code <= 82) return '阵雨';
  if (code >= 85 && code <= 86) return '阵雪';
  if (code >= 95) return '雷阵雨';
  return '多云';
}

export async function fetchWeatherForLocation(
  latitude: number,
  longitude: number,
  cityName: string,
): Promise<WeatherInfo> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(
    4,
  )}&longitude=${longitude.toFixed(
    4,
  )}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Weather API request failed');
  }
  const data = (await res.json()) as {
    current?: {
      temperature_2m: number;
      apparent_temperature: number;
      relative_humidity_2m: number;
      weather_code: number;
      wind_speed_10m: number;
    };
    daily?: {
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
    };
  };

  if (!data.current) {
    throw new Error('Incomplete weather payload');
  }

  return {
    cityName,
    temperature: Math.round(data.current.temperature_2m),
    apparentTemperature: Math.round(data.current.apparent_temperature),
    humidity: Math.round(data.current.relative_humidity_2m),
    windSpeed: Math.round(data.current.wind_speed_10m),
    weatherCode: data.current.weather_code,
    conditionText: describeWeatherCode(data.current.weather_code),
    tempMax:
      typeof data.daily?.temperature_2m_max?.[0] === 'number'
        ? Math.round(data.daily.temperature_2m_max[0])
        : undefined,
    tempMin:
      typeof data.daily?.temperature_2m_min?.[0] === 'number'
        ? Math.round(data.daily.temperature_2m_min[0])
        : undefined,
    updatedAt: Date.now(),
  };
}

export async function searchCityCoordinates(
  query: string,
): Promise<CityPreset[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed,
  )}&count=5&language=zh&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = (await res.json()) as {
    results?: Array<{
      name: string;
      admin1?: string;
      latitude: number;
      longitude: number;
    }>;
  };
  return (data.results ?? []).map((r) => ({
    name: r.admin1 && r.admin1 !== r.name ? `${r.name} (${r.admin1})` : r.name,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export const WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六'];
