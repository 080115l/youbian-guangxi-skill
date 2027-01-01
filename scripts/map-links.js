/**
 * 游遍中国·广西篇 地图导航链接生成与坐标校验
 * 坐标系：高德/腾讯 GCJ-02；百度 BD-09（coord_type=bd09ll）。
 * 导出：GuangxiMapLinks（UMD：浏览器全局 + module.exports）。
 */

(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.GuangxiMapLinks = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // 省界多边形数据源：阿里云 DataV 公开行政区划 GeoJSON（450000 广西壮族自治区），公开下载后按经度均匀抽稀。
  // 共 239 点，坐标系 GCJ-02 近似；仅用于境内外粗复核，非测绘精确边界。
  // 矩形外接框（PROV_BBOX）仅作粗筛；最终是否在广西境内由下方省界多边形逐环复核。
  const PROV_BBOX = {"minLng":104.471749,"maxLng":112.050585,"minLat":21.424478,"maxLat":26.377996};

  function inBBox(lng, lat) {
    return (
      lng >= PROV_BBOX.minLng && lng <= PROV_BBOX.maxLng &&
      lat >= PROV_BBOX.minLat && lat <= PROV_BBOX.maxLat
    );
  }

  // 广西省界多边形（GCJ-02 近似，抽稀自公开 GeoJSON；顺时针外环，点在多边形内复核，非测绘精确边界）。
  const PROV_POLY = [[109.764763,25.876194],[109.68522,25.901103],[109.723507,25.974614],[109.649292,26.016793],[109.528721,25.995786],[109.406856,25.961037],[109.373745,25.853329],[109.334164,25.772024],[109.256371,25.71977],[109.175382,25.804887],[109.144934,25.744389],[109.080539,25.788646],[108.98973,25.763011],[108.912166,25.718366],[108.983869,25.72058],[109.071937,25.708215],[109.046362,25.574818],[109.025125,25.512472],[108.897475,25.540864],[108.81268,25.526372],[108.78444,25.606006],[108.689825,25.604006],[108.675896,25.524857],[108.618503,25.483911],[108.595287,25.40766],[108.589045,25.335315],[108.513841,25.428716],[108.415039,25.461673],[108.317076,25.52264],[108.225886,25.426984],[108.179987,25.427904],[108.1366,25.343114],[108.121757,25.231053],[107.950492,25.17417],[107.819493,25.129198],[107.782651,25.170428],[107.696258,25.219885],[107.614355,25.276963],[107.554069,25.239565],[107.472242,25.213758],[107.409141,25.347122],[107.364688,25.394992],[107.332718,25.446738],[107.275782,25.535511],[107.185202,25.578332],[107.03974,25.503331],[106.967504,25.410366],[107.009902,25.290294],[106.904098,25.231541],[106.732148,25.162292],[106.614317,25.116338],[106.449978,25.033232],[106.316391,24.983102],[106.191634,24.953383],[106.192167,24.896969],[106.187828,24.791627],[106.097248,24.705905],[105.988247,24.658638],[105.864099,24.729478],[105.705697,24.768501],[105.523395,24.801583],[105.428171,24.930723],[105.263985,24.956209],[105.145469,24.96463],[105.077952,24.918331],[105.017058,24.785261],[104.803167,24.665718],[104.666078,24.656895],[104.514223,24.704272],[104.471749,24.635052],[104.530131,24.530578],[104.573595,24.447296],[104.610969,24.377116],[104.704365,24.409482],[104.822881,24.443804],[105.003281,24.43191],[105.102919,24.382247],[105.171654,24.299577],[105.215269,24.21494],[105.178504,24.150319],[105.265431,24.064598],[105.328913,24.106235],[105.402976,24.049056],[105.504746,24.044404],[105.587638,24.129755],[105.649446,24.033074],[105.789427,24.039478],[105.901625,24.046921],[105.998294,24.124231],[106.075554,24.028422],[106.139113,23.921037],[106.192319,23.824747],[106.149541,23.665386],[106.072205,23.495608],[105.996772,23.480493],[105.852376,23.526933],[105.699836,23.401425],[105.688647,23.371446],[105.681035,23.321539],[105.615726,23.314274],[105.552852,23.183827],[105.625545,23.064336],[105.748171,23.030145],[105.867524,22.940103],[105.959322,22.948933],[106.085982,22.996441],[106.268437,22.898814],[106.371196,22.878275],[106.504555,22.910462],[106.633956,22.887993],[106.709465,22.866292],[106.840996,22.799569],[106.764802,22.727562],[106.725602,22.634609],[106.66661,22.572642],[106.601758,22.547848],[106.562024,22.443973],[106.574355,22.338191],[106.669426,22.309917],[106.673385,22.182613],[106.717761,22.074412],[106.694622,21.961904],[106.828741,21.97552],[106.981282,21.92755],[107.009826,21.835844],[107.181015,21.747196],[107.302271,21.739236],[107.431139,21.641839],[107.508399,21.594425],[107.665125,21.61259],[107.800083,21.651086],[107.891881,21.622897],[107.945924,21.562714],[108.133631,21.505016],[108.179607,21.57113],[108.234488,21.532558],[108.3715,21.534732],[108.554792,21.633817],[108.685867,21.660778],[108.711443,21.614484],[108.756428,21.60908],[108.915972,21.596264],[109.152013,21.540752],[109.046666,21.424478],[109.279054,21.427323],[109.576828,21.493585],[109.704173,21.462633],[109.754487,21.582611],[109.784706,21.638162],[109.882898,21.648746],[109.922632,21.727489],[109.945391,21.830336],[110.054316,21.856815],[110.133478,21.899861],[110.232432,21.87884],[110.36815,21.889017],[110.359168,21.98808],[110.360919,22.132104],[110.358331,22.186276],[110.430795,22.206197],[110.529292,22.16441],[110.658159,22.167574],[110.664629,22.245364],[110.784515,22.280805],[110.729406,22.366348],[110.692641,22.457765],[110.740443,22.498855],[110.778654,22.58537],[110.877683,22.582658],[110.987369,22.640196],[111.089139,22.689028],[111.174696,22.740109],[111.256827,22.793823],[111.339643,22.868557],[111.363925,22.968799],[111.433953,23.036212],[111.376561,23.142006],[111.365752,23.236924],[111.3656,23.319778],[111.400005,23.456854],[111.478406,23.543911],[111.564267,23.633216],[111.63559,23.684542],[111.639167,23.786529],[111.698387,23.837466],[111.796199,23.815701],[111.822916,23.91123],[111.897512,23.946618],[111.887921,24.079153],[111.893478,24.224177],[111.974086,24.256419],[112.050585,24.332564],[111.98657,24.464481],[111.972031,24.578602],[111.944096,24.674486],[111.997683,24.758923],[111.868739,24.771821],[111.70402,24.778187],[111.597683,24.693872],[111.504134,24.664901],[111.464172,24.733887],[111.459453,24.882345],[111.438368,24.984297],[111.435476,25.093383],[111.321756,25.104942],[111.219301,25.093545],[111.096979,24.974898],[110.997189,24.927027],[110.975419,24.987773],[110.977626,25.108958],[111.077874,25.20107],[111.163887,25.34241],[111.278977,25.423303],[111.343145,25.602763],[111.327312,25.732728],[111.433268,25.846263],[111.432203,25.886924],[111.327617,25.900187],[111.22912,25.897491],[111.196694,25.970843],[111.265961,26.096044],[111.27068,26.200788],[111.240538,26.267071],[111.168911,26.310487],[111.061204,26.325367],[110.98364,26.377996],[110.93972,26.286685],[110.834296,26.255892],[110.741737,26.313925],[110.612336,26.333639],[110.517569,26.186806],[110.377132,26.09443],[110.245828,25.96858],[110.165828,26.023848],[110.072127,26.063909],[110.030186,26.166099],[109.899035,26.095183],[109.782422,25.997187],[109.77953,25.865948]];

  function pointInPolygon(lng, lat, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      const onEdge = (lng === xi && lat === yi) || (lng === xj && lat === yj);
      if (onEdge) return true;
      const intersect = ((yi > lat) !== (yj > lat)) &&
        (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /** 校验坐标是否为有效数字、非 0,0 且落在广西范围（bbox 粗筛 + 多边形复核）；点位名称必须非空 */
  function validatePoint(p) {
    if (!p || typeof p !== 'object') return false;
    const lng = Number(p.lng);
    const lat = Number(p.lat);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;
    if (lng === 0 || lat === 0) return false;
    if (typeof p.name !== 'string' || !p.name.trim()) return false;
    if (!inBBox(lng, lat)) return false;
    return pointInPolygon(lng, lat, PROV_POLY);
  }

  function checkPoint(p) {
    if (!validatePoint(p)) {
      throw new Error('点位名称缺失，或坐标缺失、非数字、为 0,0 或超出广西范围，请核对点位');
    }
    return true;
  }

  /** GCJ-02 转 BD-09 */
  function gcj02ToBd09(lng, lat) {
    const x = lng;
    const y = lat;
    const z = Math.sqrt(x * x + y * y) + 0.00002 * Math.sin(y * Math.PI * 3000 / 180);
    const theta = Math.atan2(y, x) + 0.000003 * Math.cos(x * Math.PI * 3000 / 180);
    const bdLng = z * Math.cos(theta) + 0.0065;
    const bdLat = z * Math.sin(theta) + 0.006;
    return { lng: bdLng, lat: bdLat };
  }

  /** BD-09 转 GCJ-02 */
  function bd09ToGcj02(bdLng, bdLat) {
    const x = bdLng - 0.0065;
    const y = bdLat - 0.006;
    const z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * Math.PI * 3000 / 180);
    const theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * Math.PI * 3000 / 180);
    const gcjLng = z * Math.cos(theta);
    const gcjLat = z * Math.sin(theta);
    return { lng: gcjLng, lat: gcjLat };
  }

  const enc = encodeURIComponent;

  /** 单点定位链接（高德/百度/腾讯） */
  function pointLink(point, platform) {
    checkPoint(point);
    const name = enc(point.name);
    const city = enc(point.city || '广西');
    if (platform === 'amap') {
      return `https://uri.amap.com/marker?position=${point.lng},${point.lat}&name=${name}&city=${city}&src=youbian-guangxi&callnative=1`;
    }
    if (platform === 'baidu') {
      const bd = gcj02ToBd09(point.lng, point.lat);
      return `https://api.map.baidu.com/marker?location=${bd.lat},${bd.lng}&title=${name}&content=${name}&output=html&coord_type=bd09ll&region=${city}`;
    }
    if (platform === 'qq') {
      return `https://apis.map.qq.com/uri/v1/marker?marker=coord:${point.lat},${point.lng};title=${name}&referer=youbian-guangxi`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /** 点到点路线链接 */
  function routeLink(from, to, platform) {
    checkPoint(from);
    checkPoint(to);
    const fromName = enc(from.name);
    const toName = enc(to.name);
    const city = enc(from.city || to.city || '广西');
    if (platform === 'amap') {
      return `https://uri.amap.com/navigation?from=${from.lng},${from.lat},${fromName}&to=${to.lng},${to.lat},${toName}&mode=car&policy=1&src=youbian-guangxi&callnative=1`;
    }
    if (platform === 'baidu') {
      const f = gcj02ToBd09(from.lng, from.lat);
      const t = gcj02ToBd09(to.lng, to.lat);
      return `https://api.map.baidu.com/direction?origin=${f.lat},${f.lng}&destination=${t.lat},${t.lng}&mode=driving&region=${city}&output=html&coord_type=bd09ll&src=youbian-guangxi`;
    }
    if (platform === 'qq') {
      return `https://apis.map.qq.com/uri/v1/routeplan?type=drive&from=${fromName}&fromcoord=${from.lat},${from.lng}&to=${toName}&tocoord=${to.lat},${to.lng}&referer=youbian-guangxi&policy=1`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /** 多点串联路线（途经点） */
  function multiStopLink(points, platform) {
    if (!Array.isArray(points) || points.length < 2) {
      throw new Error('多点串联至少需要 2 个点位');
    }
    points.forEach(checkPoint);
    const from = points[0];
    const to = points[points.length - 1];
    const via = points.slice(1, -1);
    if (platform === 'amap') {
      const viaStr = via.map(p => `${p.lng},${p.lat},${enc(p.name)}`).join(';');
      return `https://uri.amap.com/navigation?from=${from.lng},${from.lat},${enc(from.name)}&to=${to.lng},${to.lat},${enc(to.name)}&via=${viaStr}&mode=car&policy=1&src=youbian-guangxi&callnative=1`;
    }
    if (platform === 'baidu') {
      const f = gcj02ToBd09(from.lng, from.lat);
      const t = gcj02ToBd09(to.lng, to.lat);
      const v = via.map(p => { const b = gcj02ToBd09(p.lng, p.lat); return `${b.lat},${b.lng}`; }).join('|');
      return `https://api.map.baidu.com/direction?origin=${f.lat},${f.lng}&destination=${t.lat},${t.lng}&waypoints=${v}&mode=driving&region=${enc('广西')}&output=html&coord_type=bd09ll&src=youbian-guangxi`;
    }
    if (platform === 'qq') {
      const v = via.map(p => `${p.lat},${p.lng}`).join(';');
      return `https://apis.map.qq.com/uri/v1/routeplan?type=drive&from=${enc(from.name)}&fromcoord=${from.lat},${from.lng}&to=${enc(to.name)}&tocoord=${to.lat},${to.lng}&via=${v}&referer=youbian-guangxi`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /**
   * 关键词搜索链接（美食/购物/摄影点位无坐标时使用）
   * @param {string} keyword 搜索关键词
   * @param {string} platform amap / baidu / qq
   * @param {string} [city] 城市/地区名，默认「广西」
   */
  function searchLink(keyword, platform, city) {
    if (!keyword || typeof keyword !== 'string' || !keyword.trim()) throw new Error('keyword 不能为空');
    const kw = enc(keyword);
    const region = enc(city || '广西');
    if (platform === 'amap') {
      return `https://uri.amap.com/search?keyword=${kw}&city=${region}&src=youbian-guangxi&callnative=1`;
    }
    if (platform === 'baidu') {
      return `https://map.baidu.com/search/${kw}/?region=${region}&output=html`;
    }
    if (platform === 'qq') {
      return `https://apis.map.qq.com/uri/v1/search?keyword=${kw}&region=${region}&referer=youbian-guangxi`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /** 按地名归属选择地图 region（本篇统一「广西」） */
  function regionOf(/* name */) {
    return '广西';
  }

  /** 一次性返回三平台单点链接 */
  function buildAll(point) {
    return {
      amap: pointLink(point, 'amap'),
      baidu: pointLink(point, 'baidu'),
      qq: pointLink(point, 'qq'),
      order: ['amap', 'baidu', 'qq']
    };
  }

  return {
    GCJ_BBOX: PROV_BBOX,
    checkPoint,
    validatePoint,
    gcj02ToBd09,
    bd09ToGcj02,
    pointLink,
    routeLink,
    multiStopLink,
    searchLink,
    regionOf,
    buildAll
  };
});
