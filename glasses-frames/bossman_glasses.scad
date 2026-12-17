// =====================================================================
//  Modular 3D-printed glasses  -  v4 (traced from your photos)
//  Units: mm.  Coordinates when worn:  X = left/right (+X = wearer's right),
//  Y = up, Z = towards the face.  The front face of the frame sits at Z = 0.
//
//  Pick a part with PART, or run make_stls.sh to export them all.
// =====================================================================

/* [Part] */
PART = "assembly"; // [assembly, front, temple_R, temple_L, tip_daily_R, tip_daily_L, tip_sport_R, tip_sport_L, saddle, sun_clip, shield_R, shield_L, torch_holder, test_rim, lens_template]

// Generated from your photos.
// TRACED_LENS: test-1 shape (wire rim in IMG_5439, levelled, top turned 2.1 deg), confirmed by your test print;
//   perspective-corrected from the ruler ticks, matched to the frame photo IMG_5462 for
//   orientation, top levelled. 53.5 x 45.3 mm. Centred, temple side +X, up +Y.
// TRACED_OUTER / TRACED_SLOT: the reference frame outline scaled (x0.0974 mm per traced px)
//   so your lens plus at least 2.6 mm of rim fits, each half moved 2.94 mm inwards
//   so the lenses keep your old frame's spacing.
TRACED_LENS = [[-4.062,-24.033],[-6.312,-23.721],[-7.739,-23.464],[-8.982,-23.199],[-10.617,-22.774],[-11.856,-22.384],[-13.462,-21.760],[-14.655,-21.203],[-15.632,-20.671],[-16.581,-20.059],[-17.632,-19.265],[-18.480,-18.518],[-19.265,-17.726],[-19.852,-17.043],[-20.787,-15.815],[-21.643,-14.538],[-22.309,-13.397],[-23.091,-11.814],[-23.841,-10.015],[-24.582,-7.971],[-25.111,-6.312],[-26.773,3.865],[-26.797,5.092],[-26.710,7.492],[-26.431,9.707],[-26.145,10.934],[-25.766,12.135],[-25.376,13.071],[-24.907,13.965],[-24.360,14.841],[-23.755,15.640],[-23.247,16.215],[-22.509,16.923],[-21.528,17.700],[-20.681,18.266],[-19.606,18.895],[-18.275,19.561],[-17.144,20.034],[-15.775,20.527],[-12.667,21.392],[-9.835,21.962],[-6.883,22.348],[-3.213,22.613],[0.419,22.654],[2.230,22.573],[4.238,22.412],[7.974,21.986],[10.130,21.662],[12.348,21.217],[15.337,20.416],[16.991,19.865],[18.183,19.402],[19.357,18.860],[20.277,18.367],[21.807,17.351],[23.007,16.314],[23.564,15.744],[24.231,14.954],[24.695,14.321],[25.110,13.648],[25.835,12.249],[26.286,10.979],[26.604,9.434],[26.736,7.613],[26.766,5.838],[26.712,4.096],[26.500,1.187],[26.008,-2.072],[25.435,-4.774],[24.679,-7.417],[23.732,-10.202],[22.656,-12.705],[21.685,-14.532],[20.945,-15.704],[20.123,-16.838],[18.893,-18.198],[17.530,-19.427],[16.403,-20.259],[15.233,-20.987],[13.992,-21.610],[12.740,-22.150],[10.845,-22.794],[8.724,-23.328],[6.619,-23.737],[4.540,-24.015],[2.667,-24.167],[0.215,-24.234],[-2.431,-24.161]];
TRACED_OUTER = [[-73.603,12.362],[-73.507,12.464],[-73.506,12.849],[-73.412,12.945],[-73.408,13.044],[-73.116,13.336],[-73.017,13.340],[-72.921,13.434],[-68.645,13.434],[-68.538,13.531],[-68.347,13.533],[-68.246,13.629],[-68.055,13.630],[-67.954,13.726],[-67.765,13.727],[-67.662,13.823],[-67.462,13.829],[-67.272,14.018],[-67.173,14.022],[-66.980,14.213],[-66.876,14.220],[-66.395,14.700],[-66.296,14.704],[-66.209,14.789],[-66.200,14.895],[-65.235,15.860],[-65.226,15.967],[-64.259,16.934],[-64.252,17.038],[-63.772,17.518],[-63.765,17.623],[-61.437,19.951],[-61.428,20.057],[-61.233,20.252],[-61.129,20.259],[-60.649,20.739],[-60.549,20.743],[-60.356,20.934],[-60.252,20.941],[-59.869,21.323],[-59.765,21.330],[-59.480,21.616],[-59.183,21.718],[-58.993,21.908],[-58.896,21.910],[-58.603,22.103],[-58.504,22.106],[-58.408,22.200],[-58.309,22.204],[-58.213,22.297],[-58.114,22.301],[-58.019,22.395],[-57.920,22.398],[-57.824,22.492],[-57.725,22.496],[-57.532,22.687],[-57.341,22.688],[-57.239,22.785],[-57.140,22.788],[-56.850,23.077],[-56.470,23.077],[-56.363,23.174],[-55.980,23.175],[-55.681,23.369],[-55.582,23.372],[-55.486,23.466],[-55.106,23.467],[-54.999,23.564],[-54.613,23.565],[-54.512,23.661],[-54.129,23.662],[-54.025,23.759],[-53.829,23.762],[-53.733,23.856],[-53.158,23.856],[-53.051,23.953],[-52.376,23.954],[-52.272,24.051],[-51.981,24.053],[-51.882,24.148],[-51.496,24.149],[-51.395,24.246],[-50.139,24.246],[-50.032,24.343],[-49.457,24.343],[-49.350,24.440],[-48.772,24.441],[-48.668,24.538],[-47.895,24.538],[-47.791,24.635],[-46.730,24.635],[-46.623,24.733],[-45.658,24.733],[-45.551,24.830],[-44.584,24.831],[-44.480,24.927],[-43.226,24.927],[-43.116,25.025],[-42.149,25.025],[-42.045,25.122],[-41.759,25.123],[-41.655,25.220],[-41.369,25.220],[-41.265,25.317],[-40.983,25.317],[-40.876,25.414],[-40.587,25.416],[-40.486,25.512],[-40.290,25.515],[-40.194,25.609],[-39.900,25.710],[-39.804,25.804],[-39.324,25.805],[-39.220,25.901],[-39.024,25.905],[-38.928,25.999],[-37.768,25.999],[-37.661,26.096],[-32.890,26.096],[-32.779,25.999],[-18.778,25.999],[-18.667,26.096],[18.667,26.096],[18.778,25.999],[32.779,25.999],[32.890,26.096],[37.661,26.096],[37.768,25.999],[38.928,25.999],[39.024,25.905],[39.220,25.901],[39.324,25.805],[39.804,25.804],[40.095,25.613],[40.194,25.609],[40.290,25.515],[40.486,25.512],[40.587,25.416],[40.876,25.414],[40.977,25.318],[41.265,25.317],[41.367,25.221],[41.655,25.220],[41.753,25.124],[42.045,25.122],[42.152,25.025],[43.116,25.025],[43.226,24.927],[44.480,24.927],[44.584,24.831],[45.551,24.830],[45.658,24.733],[46.623,24.733],[46.730,24.635],[47.791,24.635],[47.898,24.538],[48.668,24.538],[48.772,24.441],[49.350,24.440],[49.457,24.343],[50.032,24.343],[50.139,24.246],[51.395,24.246],[51.496,24.149],[51.882,24.148],[51.981,24.053],[52.272,24.051],[52.376,23.954],[53.051,23.953],[53.158,23.856],[53.733,23.856],[53.829,23.762],[54.025,23.759],[54.129,23.662],[54.512,23.661],[54.613,23.565],[54.999,23.564],[55.106,23.467],[55.486,23.466],[55.582,23.372],[55.681,23.369],[55.980,23.175],[56.363,23.174],[56.470,23.077],[56.850,23.077],[57.140,22.788],[57.239,22.785],[57.341,22.688],[57.532,22.687],[57.725,22.496],[57.824,22.492],[57.920,22.398],[58.019,22.395],[58.114,22.301],[58.213,22.297],[58.309,22.204],[58.408,22.200],[58.504,22.106],[58.603,22.103],[58.896,21.910],[58.993,21.908],[59.183,21.718],[59.480,21.616],[59.765,21.330],[59.869,21.323],[60.255,20.939],[60.356,20.934],[60.549,20.743],[60.649,20.739],[61.131,20.257],[61.233,20.252],[61.428,20.057],[61.437,19.951],[63.765,17.623],[63.772,17.518],[64.252,17.038],[64.259,16.934],[65.226,15.967],[65.235,15.860],[66.200,14.895],[66.209,14.789],[66.296,14.704],[66.395,14.700],[66.876,14.220],[66.980,14.213],[67.173,14.022],[67.272,14.018],[67.462,13.829],[67.662,13.823],[67.765,13.727],[67.954,13.726],[68.055,13.630],[68.246,13.629],[68.347,13.533],[68.538,13.531],[68.645,13.434],[72.921,13.434],[73.017,13.340],[73.116,13.336],[73.408,13.045],[73.412,12.945],[73.506,12.849],[73.507,12.464],[73.603,12.362],[73.603,6.129],[73.506,6.022],[73.506,5.350],[73.116,4.765],[73.017,4.762],[72.824,4.570],[72.725,4.567],[72.434,4.376],[71.951,4.374],[71.850,4.278],[71.653,4.275],[71.363,4.083],[71.172,4.082],[71.071,3.986],[70.880,3.985],[70.778,3.889],[70.679,3.885],[70.486,3.694],[70.192,3.593],[69.902,3.304],[69.798,3.297],[69.711,3.208],[69.707,3.109],[69.605,3.104],[69.424,2.923],[69.415,2.817],[69.126,2.527],[69.123,2.330],[68.933,2.139],[68.928,2.038],[68.832,1.937],[68.830,1.746],[68.734,1.642],[68.733,1.356],[68.639,1.260],[68.636,1.161],[68.442,0.963],[68.441,0.285],[68.345,0.183],[68.343,-0.008],[68.249,-0.103],[68.246,-0.202],[68.052,-0.498],[68.051,-1.079],[67.954,-1.183],[67.954,-1.566],[67.762,-1.857],[67.759,-2.053],[67.662,-2.157],[67.661,-2.832],[67.566,-2.931],[67.564,-3.124],[67.470,-3.220],[67.467,-3.417],[67.370,-3.521],[67.369,-3.904],[67.272,-4.011],[67.272,-4.488],[67.177,-4.586],[67.174,-4.878],[67.078,-4.982],[67.077,-5.268],[66.882,-6.338],[66.006,-9.845],[64.837,-13.254],[64.058,-15.202],[63.279,-16.760],[62.889,-17.442],[61.428,-19.488],[59.869,-20.852],[58.701,-21.728],[49.838,-26.793],[49.545,-26.891],[43.603,-27.183],[31.428,-27.183],[26.850,-26.988],[24.513,-26.793],[23.927,-26.695],[19.057,-23.189],[17.695,-22.021],[16.915,-21.242],[15.454,-19.488],[13.895,-17.247],[11.558,-13.157],[11.168,-12.377],[9.610,-8.871],[8.831,-7.021],[8.149,-5.073],[8.146,-4.879],[7.954,-4.586],[7.953,-4.297],[7.857,-4.196],[7.853,-3.999],[7.662,-3.709],[7.660,-3.518],[7.564,-3.417],[7.564,-3.228],[7.467,-3.124],[7.465,-2.931],[7.272,-2.637],[7.271,-2.449],[7.175,-2.345],[7.172,-2.151],[6.980,-1.858],[6.976,-1.759],[6.882,-1.663],[6.879,-1.564],[6.785,-1.469],[6.784,-1.180],[6.688,-1.079],[6.684,-0.883],[6.493,-0.592],[6.492,-0.404],[6.395,-0.300],[6.394,-0.109],[6.298,-0.008],[6.297,0.183],[6.201,0.285],[6.199,0.476],[6.103,0.577],[6.102,0.768],[6.006,0.869],[6.005,1.057],[5.908,1.161],[5.908,1.447],[5.811,1.551],[5.810,1.742],[5.616,2.038],[5.615,2.229],[5.519,2.330],[5.518,2.716],[5.324,3.012],[5.320,3.111],[5.227,3.207],[5.225,3.690],[5.032,3.986],[5.028,4.085],[4.934,4.181],[4.931,4.280],[4.837,4.376],[4.836,4.761],[4.740,4.863],[4.736,5.059],[4.545,5.350],[4.543,5.543],[4.447,5.642],[4.446,6.125],[4.253,6.421],[4.249,6.520],[4.155,6.616],[4.154,6.807],[4.058,6.908],[4.057,7.391],[3.863,7.687],[3.862,7.875],[3.766,7.979],[3.764,8.170],[3.668,8.272],[3.667,8.463],[3.571,8.564],[3.569,8.852],[3.376,9.148],[3.372,9.247],[3.279,9.343],[3.277,9.534],[3.181,9.635],[3.178,9.734],[2.986,9.927],[2.978,10.034],[2.214,10.797],[2.110,10.804],[1.917,10.995],[1.623,11.096],[1.430,11.288],[1.331,11.291],[1.229,11.387],[0.941,11.389],[0.840,11.485],[0.649,11.486],[0.548,11.582],[0.357,11.583],[0.253,11.680],[-0.255,11.679],[-0.357,11.583],[-0.545,11.583],[-0.649,11.486],[-0.843,11.484],[-0.941,11.389],[-1.232,11.386],[-1.331,11.291],[-1.435,11.284],[-1.623,11.096],[-1.919,10.994],[-2.110,10.804],[-2.216,10.795],[-2.978,10.034],[-2.986,9.927],[-3.178,9.734],[-3.181,9.635],[-3.277,9.534],[-3.279,9.343],[-3.372,9.247],[-3.376,9.148],[-3.569,8.852],[-3.571,8.564],[-3.667,8.463],[-3.668,8.272],[-3.764,8.170],[-3.766,7.979],[-3.862,7.875],[-3.863,7.687],[-4.057,7.391],[-4.058,6.908],[-4.154,6.807],[-4.155,6.616],[-4.249,6.520],[-4.253,6.421],[-4.446,6.125],[-4.447,5.642],[-4.543,5.543],[-4.545,5.350],[-4.736,5.059],[-4.740,4.863],[-4.836,4.761],[-4.837,4.376],[-4.931,4.280],[-4.934,4.181],[-5.028,4.085],[-5.032,3.986],[-5.225,3.690],[-5.227,3.207],[-5.320,3.111],[-5.324,3.012],[-5.518,2.716],[-5.519,2.330],[-5.615,2.229],[-5.616,2.038],[-5.810,1.742],[-5.811,1.551],[-5.908,1.447],[-5.908,1.161],[-6.005,1.057],[-6.006,0.869],[-6.102,0.768],[-6.103,0.577],[-6.199,0.476],[-6.201,0.285],[-6.297,0.183],[-6.298,-0.008],[-6.394,-0.109],[-6.395,-0.300],[-6.492,-0.404],[-6.493,-0.592],[-6.684,-0.883],[-6.688,-1.079],[-6.784,-1.180],[-6.785,-1.469],[-6.879,-1.564],[-6.882,-1.663],[-6.976,-1.759],[-6.980,-1.858],[-7.172,-2.151],[-7.175,-2.345],[-7.271,-2.449],[-7.272,-2.637],[-7.465,-2.931],[-7.467,-3.124],[-7.564,-3.228],[-7.564,-3.417],[-7.660,-3.518],[-7.662,-3.709],[-7.853,-3.999],[-7.857,-4.196],[-7.953,-4.297],[-7.954,-4.586],[-8.146,-4.879],[-8.149,-5.073],[-8.831,-7.021],[-11.168,-12.377],[-11.558,-13.157],[-13.896,-17.248],[-15.454,-19.488],[-16.915,-21.241],[-17.695,-22.021],[-19.058,-23.190],[-23.929,-26.696],[-24.513,-26.793],[-26.850,-26.988],[-31.428,-27.183],[-43.604,-27.183],[-49.544,-26.891],[-49.837,-26.793],[-58.700,-21.729],[-59.869,-20.852],[-61.428,-19.488],[-62.889,-17.442],[-63.279,-16.760],[-64.057,-15.203],[-64.837,-13.254],[-65.616,-11.014],[-66.006,-9.845],[-66.882,-6.339],[-67.077,-5.268],[-67.078,-4.982],[-67.174,-4.878],[-67.177,-4.586],[-67.272,-4.488],[-67.272,-4.011],[-67.369,-3.904],[-67.370,-3.521],[-67.467,-3.417],[-67.470,-3.220],[-67.564,-3.124],[-67.566,-2.931],[-67.661,-2.832],[-67.662,-2.157],[-67.759,-2.053],[-67.762,-1.857],[-67.954,-1.566],[-67.954,-1.183],[-68.051,-1.079],[-68.052,-0.501],[-68.246,-0.202],[-68.249,-0.103],[-68.343,-0.008],[-68.345,0.183],[-68.441,0.285],[-68.441,0.960],[-68.636,1.161],[-68.639,1.260],[-68.733,1.356],[-68.734,1.642],[-68.830,1.746],[-68.834,1.942],[-68.928,2.038],[-68.935,2.142],[-69.123,2.330],[-69.128,2.529],[-69.415,2.817],[-69.422,2.921],[-69.605,3.104],[-69.707,3.109],[-69.711,3.208],[-69.796,3.295],[-69.902,3.304],[-70.190,3.591],[-70.486,3.694],[-70.674,3.882],[-70.778,3.889],[-70.877,3.984],[-71.071,3.986],[-71.175,4.083],[-71.363,4.083],[-71.656,4.276],[-71.850,4.278],[-71.957,4.375],[-72.434,4.376],[-72.725,4.567],[-72.824,4.570],[-73.012,4.758],[-73.116,4.765],[-73.213,4.863],[-73.219,4.964],[-73.408,5.155],[-73.412,5.254],[-73.506,5.350],[-73.506,6.022],[-73.603,6.129]];
TRACED_OUTER_S = [[-73.603,6.206],[-73.603,12.205],[-73.458,12.898],[-73.348,13.104],[-73.171,13.281],[-72.965,13.391],[-72.733,13.434],[-68.734,13.434],[-68.520,13.531],[-68.058,13.630],[-67.635,13.824],[-67.406,13.884],[-67.024,14.170],[-66.816,14.280],[-66.462,14.633],[-66.256,14.743],[-66.145,14.950],[-65.262,15.833],[-65.151,16.042],[-64.621,16.573],[-64.167,17.168],[-63.362,18.124],[-62.667,18.844],[-61.548,19.840],[-61.429,20.045],[-61.260,20.225],[-61.053,20.335],[-60.700,20.688],[-60.300,20.937],[-59.932,21.260],[-59.725,21.370],[-59.549,21.547],[-58.710,22.033],[-58.487,22.122],[-57.463,22.687],[-57.043,22.885],[-56.865,23.062],[-56.621,23.077],[-56.397,23.144],[-55.921,23.214],[-55.499,23.453],[-55.254,23.467],[-55.031,23.535],[-54.092,23.696],[-53.656,23.856],[-53.409,23.881],[-50.026,24.773],[-47.820,25.212],[-45.347,25.578],[-41.620,26.001],[-39.627,26.161],[-37.879,26.242],[-33.879,26.213],[-30.637,25.999],[-18.889,25.999],[-18.672,26.092],[-18.423,26.096],[18.423,26.096],[18.672,26.092],[18.889,25.999],[30.637,25.999],[33.879,26.213],[37.629,26.251],[39.627,26.161],[41.620,26.001],[45.595,25.548],[47.820,25.212],[50.270,24.720],[53.409,23.881],[53.656,23.856],[54.092,23.696],[55.031,23.535],[55.254,23.467],[55.499,23.453],[55.921,23.214],[56.397,23.144],[56.621,23.077],[56.865,23.062],[57.043,22.885],[57.463,22.687],[58.487,22.122],[58.710,22.033],[59.549,21.547],[59.725,21.370],[59.932,21.260],[60.300,20.937],[60.700,20.688],[61.053,20.335],[61.260,20.225],[61.429,20.045],[61.548,19.840],[62.667,18.844],[63.362,18.124],[64.167,17.168],[64.621,16.573],[65.151,16.042],[65.262,15.833],[66.145,14.950],[66.256,14.743],[66.462,14.633],[66.816,14.280],[67.024,14.170],[67.406,13.885],[67.635,13.824],[68.058,13.630],[68.520,13.531],[68.734,13.434],[72.732,13.434],[72.965,13.391],[73.171,13.281],[73.349,13.104],[73.458,12.898],[73.603,12.205],[73.603,6.206],[73.506,5.993],[73.506,5.493],[73.447,5.261],[73.169,4.845],[72.791,4.569],[72.348,4.376],[72.099,4.375],[71.640,4.266],[71.431,4.128],[71.195,4.082],[70.771,3.889],[70.139,3.540],[69.961,3.363],[69.754,3.252],[69.438,2.937],[69.328,2.729],[69.152,2.552],[69.111,2.318],[68.934,2.139],[68.832,1.929],[68.733,1.467],[68.442,0.836],[68.441,0.335],[68.171,-0.316],[68.052,-0.531],[68.051,-1.031],[67.954,-1.243],[67.954,-1.492],[67.669,-2.149],[67.661,-2.647],[67.564,-3.108],[67.370,-3.532],[67.369,-3.782],[67.283,-3.999],[67.268,-4.493],[67.176,-4.706],[67.121,-4.935],[66.867,-6.399],[66.019,-9.794],[65.114,-12.391],[64.770,-13.328],[64.285,-14.477],[63.977,-15.158],[63.511,-16.036],[63.137,-16.679],[62.462,-17.714],[61.878,-18.507],[61.407,-19.075],[60.734,-19.794],[59.828,-20.628],[58.859,-21.394],[57.633,-22.241],[55.721,-23.414],[53.334,-24.769],[51.793,-25.564],[50.668,-26.055],[49.748,-26.380],[49.045,-26.581],[48.091,-26.793],[47.121,-26.954],[45.399,-27.171],[42.424,-27.490],[40.682,-27.638],[39.187,-27.721],[37.440,-27.759],[35.943,-27.741],[34.446,-27.675],[32.704,-27.543],[28.734,-27.127],[27.013,-26.915],[25.807,-26.703],[24.635,-26.398],[23.727,-26.069],[22.846,-25.666],[21.774,-25.077],[20.516,-24.290],[19.078,-23.309],[17.882,-22.416],[16.738,-21.461],[15.836,-20.609],[15.150,-19.890],[14.339,-18.950],[13.580,-17.966],[12.871,-16.944],[12.210,-15.889],[11.598,-14.805],[11.033,-13.696],[10.411,-12.335],[9.759,-10.717],[9.182,-9.071],[7.523,-3.432],[5.855,1.501],[4.535,5.540],[3.982,7.085],[3.519,8.137],[2.955,9.099],[2.030,10.306],[1.711,10.604],[1.167,10.969],[0.768,11.133],[0.349,11.240],[0.148,11.324],[-0.147,11.324],[-0.349,11.240],[-0.768,11.133],[-1.167,10.969],[-1.711,10.603],[-2.172,10.137],[-2.955,9.099],[-3.307,8.536],[-3.618,7.932],[-3.982,7.085],[-4.384,5.986],[-5.929,1.278],[-7.302,-2.750],[-7.875,-4.582],[-9.106,-8.835],[-9.587,-10.249],[-10.123,-11.645],[-10.612,-12.792],[-11.142,-13.919],[-11.717,-15.024],[-12.210,-15.889],[-12.871,-16.944],[-13.434,-17.764],[-14.183,-18.756],[-14.820,-19.520],[-15.661,-20.432],[-16.554,-21.294],[-17.494,-22.105],[-18.475,-22.869],[-19.896,-23.876],[-21.352,-24.822],[-22.414,-25.440],[-23.504,-25.975],[-24.177,-26.244],[-25.099,-26.534],[-25.807,-26.703],[-26.770,-26.878],[-28.240,-27.072],[-30.965,-27.369],[-33.948,-27.643],[-35.693,-27.733],[-37.440,-27.759],[-39.187,-27.721],[-40.931,-27.619],[-43.169,-27.415],[-46.631,-27.022],[-48.091,-26.793],[-49.281,-26.518],[-50.211,-26.226],[-51.346,-25.770],[-52.457,-25.235],[-53.989,-24.407],[-56.150,-23.159],[-57.633,-22.241],[-58.859,-21.394],[-59.828,-20.628],[-60.559,-19.966],[-61.243,-19.259],[-61.878,-18.507],[-62.462,-17.714],[-63.137,-16.679],[-63.747,-15.599],[-64.184,-14.705],[-64.770,-13.328],[-66.019,-9.794],[-66.867,-6.399],[-67.121,-4.935],[-67.176,-4.706],[-67.268,-4.493],[-67.283,-3.999],[-67.369,-3.782],[-67.370,-3.532],[-67.564,-3.108],[-67.661,-2.647],[-67.669,-2.149],[-67.954,-1.492],[-67.954,-1.243],[-68.051,-1.031],[-68.052,-0.531],[-68.171,-0.316],[-68.441,0.335],[-68.442,0.836],[-68.733,1.467],[-68.832,1.929],[-68.934,2.139],[-69.111,2.318],[-69.152,2.552],[-69.328,2.729],[-69.438,2.937],[-69.754,3.252],[-69.961,3.363],[-70.139,3.540],[-70.771,3.889],[-71.195,4.082],[-71.431,4.128],[-71.640,4.266],[-72.099,4.375],[-72.348,4.376],[-72.571,4.466],[-72.791,4.569],[-73.169,4.845],[-73.447,5.261],[-73.506,5.493],[-73.506,5.993]];   // outline with the nose edge and bottom redrawn as clean curves (thin-rim floor built in)
TRACED_SLOT = [[-13.897,20.188],[-15.128,21.043],[-15.290,21.293],[-15.372,21.580],[-15.343,21.976],[-15.221,22.248],[-15.024,22.472],[-14.675,22.663],[-14.380,22.707],[14.380,22.707],[14.767,22.629],[15.094,22.408],[15.309,22.077],[15.380,21.688],[15.295,21.303],[15.067,20.980],[13.718,20.058],[12.523,19.096],[11.612,18.209],[10.712,17.167],[10.453,17.003],[10.054,16.920],[-10.258,16.941],[-10.453,17.003],[-10.712,17.167],[-11.612,18.209],[-12.720,19.268]];
TRACED_LENS_CX = 37.1;
TRACED_HINGE_Y = 9.05;
TRACED_ENDPIECE_H = 8.50;
TRACED_XMAX = 73.603;
TRACED_MAGS = [[0,14.3],[61.9,-14.4],[-61.9,-14.4],[66.8,11.1],[-66.8,11.1]];
TRACED_BRIDGE = [11.68, 16.92];   // lower bridge bottom / top

/* [Lens: test-1 shape, 53.9 x 47.6 mm, 20 mm bridge] */
lens_svg = "";     // optional: an exact scan of the RIGHT lens (mm, centred, temple side +X)
lens_fit = 0.20;   // rim-trace lens (old frame rim + 0.5 ridge). Ring D closed to 0.1 mm
pd = 67;           // your pupil distance (measured from the photo wearing your current glasses)
lens_inset = 3.6;  // how far each pupil sits inside its lens centre. 3.6 = exactly where your
                   // eyes sit in your current glasses. Change it once the optical centres are marked.
lens_cx = pd/2 + lens_inset;   // = 37.1, the same lens spacing as your old frame

/* [Front] */
T = 5.0;           // hinge endpiece thickness (front-to-back) - hinge geometry hangs off this
SLIM = true;       // v5: thin face, slim lower rims, built-in nose fins
Tf = SLIM ? 3.2 : T;   // face thickness away from the hinges (~20 layers)
rim_w = 2.2;       // rim band round the lens outline (was ~3)
top_keep_y = 17;   // above this the original top bar / brow line is kept at full width
groove_z = SLIM ? 1.6 : 2.3;    // centre of the lens groove from the front face (0.7 mm lips front and back when slim)
groove_h = 1.1;    // half height of the V groove
lens_overlap = 0.4;// lips cover only the bevel ridge, lens edge sits behind like a normal frame
groove_clear = 0.15;

/* [Bridge and nose] */
bridge_y0 = TRACED_BRIDGE[0]; bridge_y1 = TRACED_BRIDGE[1];   // lower (nose) bridge
sd_apex_y = 7.4;  // inner top of the nose saddle
sd_r = 4.6;       // radius over the top of the nose
sd_ang = 24;      // splay of the saddle legs from vertical
sd_len = 15;      // saddle leg length
sd_t = 2.2;       // saddle wall thickness (TPU)
sd_depth = 8;     // front-to-back depth of the saddle
sd_splay = 1.2;   // saddle is this much wider at the back
// nose pads: positions measured from your old frame's pads on the grid photo
np_y = -3.3;       // pad centre below the lens-centre line
np_gap = 15.3;     // inner face to inner face at pad centre
np_len = 13; np_t = 2.4; np_depth = 7;   // pad length, thickness, front-to-back
np_frontal = 18;   // pads lean in at the top (nose is narrower higher up)
np_splay = 1.2;    // pads 20% further apart at the back edge (~10 deg splay)
// nose piece slides UP onto a dovetail rail on the back of the bridge; your weight pushes it into the stop
nr_neck = 4.0; nr_wide = 6.0; nr_h = 2.0; nr_y0 = TRACED_BRIDGE[0]; nr_y1 = TRACED_BRIDGE[1]-0.6; nr_clr = 0.12;

/* [Hinge] */
hinge_y = TRACED_HINGE_Y;   // centre of the endpiece in the reference frame
k_r = 2.6;         // front knuckle radius
k_h = TRACED_ENDPIECE_H/2 - 1.5;   // height of each front knuckle (fills the traced endpiece)
gap_band = 1.5;    // half height of the slot the temple sits in
za = T + 3.2 + 0.35; // hinge axis behind the front face (hv_r + hv_stop)
// snap-bar hinge: solid printed bar between two lugs on the front, C-clip on the arm snaps over it
hb_bar_d = 4.0; hb_clr = 0.1; hb_ring_r = 4.5; hb_mouth = 55;  // mouth chord 3.44 < bar 4.0 = snap
hb_gap = 6.0; hb_clip_h = 5.4; hb_lug_t = 2.5; hb_stop_gap = 0.25;
// v3 arm end: open C drops onto the bar, a screwed cap closes it into a full ring
hc_clr = 0.25;      // bore clearance round the printed bar
hc_slot = 2.3;      // half-width of the open mouth (bar is 2.0 radius, so it drops straight in)
hc_split = 3.0;     // cap / arm split height on the outer side
hc_x1 = 5.0;        // outer face of the hinge block
hc_z0 = -4.4;       // front face of the hinge block = the open stop (front is 5 mm ahead: ~7 deg past straight)
hc_z1 = 7.5;        // back of the hinge block
hc_scr_z = 5.2;     // screw position behind the bar
hc_pilot = 1.7; hc_clear = 2.4;   // (v3, unused)
// v4 clevis hinge (Printables-style): slotted block on the front, flat tongue on the arm, M3 screw through both
hv_r = 3.2;          // tongue / block radius round the screw
hv_stop = 0.35;      // tongue's square corner to front plate when straight: opens ~7 deg past straight
hv_tongue = 4.0;     // tongue height
hv_clr = 0.2;        // tongue to wall clearance each side (after the screw pulls the split shut)
hv_wall_top = 2.2; hv_wall_bot = 2.8;
hv_gap = hv_tongue + 2*hv_clr + 0.5;    // printed with the 0.5 rim split still open
m3_clear = 3.4; m3_tap = 2.6;           // M3 x 10: clearance above the split, self-taps below
arm_h0 = 8.0; arm_h1 = 7.0; arm_h2 = 6.4; // taller arms: at hinge / 40 mm / hook
// rim split for fitting lenses now sits just below the hinge, held shut by a printed bow-tie key in the front face
key_L = 7.0; key_w1 = 4.4; key_w2 = 2.6; key_t = 2.4; key_fit = 0.06;
screw_clear = 2.2; screw_tap = 1.75;  // M2 x 8 screw
screw_head_d = 4.0; screw_head_h = 1.0;
slit = 0.5;        // rim split at the hinge for fitting lenses

/* [Temples] */
pantos = 9;        // front-to-arm angle, matched to your current frame (about 9 deg)
t_th = 4.5;        // temple thickness
t_kr = 2.5;        // temple knuckle radius
joint_u = 72.8;    // arm length to the hook section (was 75; hinge bar now 2.2 mm further back, so the ear bend stays put)
ten_len = 16; ten_h = 5.4; ten_t = 2.6;
ten_ch = 1.0;      // 45 deg chamfer on the tenon's inner-face corners: cuts the socket's printed bridge from 5.3 to ~3.3 mm
sock_clr = 0.15; sock_roof_clr = 0.30; sock_roof = 1.0; sock_box_h = 7.6;
// printed screw holding the ear rest on: coarse single-start thread, threads into the arm's tab
scr_d = 3.4; scr_p = 1.0; scr_e = 0.45; scr_clr = 0.2; scr_u = 8; scr_head_d = 6.0; scr_head_h = 1.0; // roof = the bridged side of the socket when the tip prints
tip_to_bend = 22;  // joint -> bend: hinge-to-bend 97 mm, just past the top of your ear (measured 100 mm from the frame front)
tip_drop_len = 42; tip_drop_R = 55;   // daily tip
hook_R = 13; hook_end = -75;          // sport hook
torch_rail = "both"; // [right, left, both, none]
rail_u0 = 7.5; rail_len = 47.5; rail_b = 4.0; rail_t = 5.6; rail_h = 1.8;   // one long rail: side shield first, torch behind it
slot_us = [];   // shield slots removed, shields ride the rail now
sh_u0 = 8; sh_L = 15; torch_u = 39; slot_h = 1.6; slot_l = 6.0;

/* [Magnets: 5 x 3 mm dia x 2 mm discs in the front, 5 in the sun clip] */
mag_d = 3.2; mag_depth = 2.1;
mag_br = [7.5, 12.75];   // either side of the bridge, where it meets the rim (thickest spot, ~8 mm across)
mag_end = [66.6, 6.0];  // endpiece magnet (THIN version: [66.6, 6.0], the thick part below the split)
mags = SLIM ? [[mag_br[0],mag_br[1]], [-mag_br[0],mag_br[1]], mag_end, [-mag_end[0],mag_end[1]]] : TRACED_MAGS;   // slim: bridge + one on each thick endpiece

/* [Add-ons] */
sc_t = 2.2;  sc_standoff = 1.8; sc_rebate = 1.1; sc_boss_r = 2.4;
sh_t = 1.2;                         // side shield thickness (TPU)
torch_d = 14.5; torch_tilt = 10; ring_w = 1.8; ring_len = 14;

$fn = 48;

// ------------------------------------------------ derived
xa = TRACED_XMAX - k_r;     // old hinge axis X (still used for clip outlines)
arm_off = 0;       // arm centred on the hinge axis again
xbar = xa;
y_split = hinge_y;  // split runs into the hinge slot, the M3 screw clamps it
x_key = xa + 0.3;

// ------------------------------------------------ helpers
module both() { children(); mirror([1,0,0]) children(); }
module teardrop2d(d) { union(){ circle(d=d); rotate(45) square(d/2); } }
module tear_y(d,y0,y1) { translate([0,y1,0]) rotate([90,0,0]) linear_extrude(y1-y0) teardrop2d(d); }

module lens2d() {
    if (lens_svg != "") import(lens_svg);
    else polygon(TRACED_LENS);
}
module hinge_block2d() {
    y1 = hinge_y + hv_gap/2 + hv_wall_top; y0 = hinge_y - hv_gap/2 - hv_wall_bot;
    offset(r=1.2) offset(delta=-1.2) translate([xa-7, y0]) square([7+hv_r, y1-y0]);
}
module bowtie2d(o=0) { offset(delta=o) polygon([[-key_w1/2,-key_L/2],[key_w1/2,-key_L/2],[key_w2/2,0],
                                               [key_w1/2,key_L/2],[-key_w1/2,key_L/2],[-key_w2/2,0]]); }
module hinge_key() { linear_extrude(key_t-0.1) bowtie2d(-key_fit); }
// Outer plastic traced from your reference photo, scaled round your lenses.
outline_inset = 1.6;   // whole outer profile pulled in evenly (THIN version: 1.6)
bar_inset = 0.0; bar_taper = 2;       // brow bar outline inset (less than the rims = a taller, separate-looking bar)
rim_min = 1.8;         // floor: plastic outside the lens edge (groove takes 0.35 of it)
corner_r = 5;          // rounds the bottom outer corners
smooth_r = 1.5;   // smooths kinks in the outer edge (where the rim floor meets the inset outline)
module face_outline2d() {
    difference(){
        union(){
            intersection(){   // top half: original lines, just inset
                offset(delta=-outline_inset) polygon(TRACED_OUTER_S);
                translate([-100,0]) square([200,100]);
            }
            // brow bar: keeps more of the outline so it stands out from the slimmer rims,
            // tapering back into the rim over bar_taper mm instead of a step
            offset(r=-0.6) offset(r=0.6) union() for (k=[0:8])
                intersection(){
                    offset(delta=-(bar_inset + (outline_inset-bar_inset)*k/8)) polygon(TRACED_OUTER);   // bar keeps the original straight top line
                    translate([-100,bar_y - bar_taper*k/8]) square([200,100]);
                }
            intersection(){   // bottom half: inset + rounded corners
                offset(r=corner_r) offset(delta=-corner_r-outline_inset) polygon(TRACED_OUTER_S);
                translate([-100,-100]) square([200,100.01]);
            }
            // (rim floor is built into TRACED_OUTER_S)
        }
        polygon(TRACED_SLOT);
    }
}
module front_outline2d() { face_outline2d(); both() hinge_block2d(); }

// ------------------------------------------------ FRONT
module groove() {
    n = 12;
    for (i=[0:n-1]) {
        z0 = groove_z - groove_h + i*2*groove_h/n;
        zm = z0 + groove_h/n;
        off = groove_clear + lens_fit
            - abs(zm-groove_z)/groove_h*(groove_clear + lens_fit + lens_overlap);
        translate([0,0,z0]) linear_extrude(2*groove_h/n+0.01) offset(delta=off) lens2d();
    }
}
module lens_cut() {
    translate([0,0,-1]) linear_extrude(T+2) offset(delta=-lens_overlap) lens2d();
    groove();
}
module hinge_lugs() {   // v4: slotted block behind the endpiece
    y1 = hinge_y + hv_gap/2 + hv_wall_top; y0 = hinge_y - hv_gap/2 - hv_wall_bot;
    difference(){
        translate([0,y0,0]) hull(){
            translate([xa,0,za]) rotate([-90,0,0]) cylinder(r=hv_r, h=y1-y0, $fn=48);
            translate([xa-hv_r,0,T-0.01]) cube([2*hv_r, y1-y0, 0.01]);
        }
        translate([xa-hv_r-1, hinge_y-hv_gap/2, T]) cube([2*hv_r+2, hv_gap, 20]);   // the slot, open at the back
    }
}
module hinge_cuts() {
    // rim split, so a lens can be sprung in; the bow-tie key holds it shut
    translate([lens_cx+5, y_split-slit/2, -1]) cube([40,slit,T+20]);
    // M3: clearance through the top wall, self-tapping into the bottom wall (teardrops point up in the print)
    translate([xa,0,za]) {
        tear_y(m3_clear, hinge_y, hinge_y+hv_gap/2+hv_wall_top+1);
        tear_y(m3_tap, hinge_y-hv_gap/2-hv_wall_bot-1, hinge_y);
    }
}
// aviator brow bar: stands deeper than the rest of the front, kept clear of the lens edge
bar_y = 20;          // everything above this line is the brow bar
bar_T = Tf + 1.6;    // brow bar depth (rest of the front is Tf)
module bar2d() {
    difference(){
        intersection(){ face_outline2d(); translate([-100,bar_y]) square([200,50]); }
        both() translate([lens_cx,0]) offset(delta=0.8) lens2d();
    }
}
module brow_bar() {   // 45 deg underside where it steps down, no ledge
    n = round((bar_T-Tf)/0.2);
    for (i=[0:n-1]) translate([0,0,Tf-0.01+i*0.2]) linear_extrude(0.21) offset(delta=-i*0.2) bar2d();
}
// soft round on every front edge (front face is on the bed): starts at 45 deg so it prints, ends tangent
fr_r = 1.2;
function fr_in(z) = pow(fr_r - z, 2) / (2*fr_r);
module front_face2d() {
    difference(){ front_outline2d(); both() translate([lens_cx,0]) offset(delta=-lens_overlap) lens2d(); }
}
module front_round() {
    n = round(fr_r/0.1);
    for (i=[0:n-1]) let(z=i*0.1)
        translate([0,0,z-0.01]) linear_extrude(0.12) difference(){
            translate([-120,-60]) square([240,120]);
            offset(r=-fr_in(z+0.05), $fn=24) front_face2d();
        }
}
module front() {
    difference(){
        union(){
            linear_extrude(Tf) face_outline2d();
            brow_bar();
            both() linear_extrude(T) hinge_block2d();
            both() hinge_lugs();
            if (SLIM) nose_fins(); else nose_rail();
        }
        both() translate([lens_cx,0,0]) lens_cut();
        both() hinge_cuts();
        if (SLIM) nose_chamfer();
        front_round();
        for (p=mags) translate([p[0],p[1],-0.01]) cylinder(d=mag_d,h=mag_depth+0.01);
    }
}

// ------------------------------------------------ TEMPLES
module station(u,h,t,v=0,xo=0) { translate([xo,v,u]) rotate([0,90,0]) cylinder(d=h,h=t,center=true); }
module slab(u,h,t) { translate([-t/2,-h/2,u-0.005]) cube([t,h,0.01]); }

module rail2d(base_x=0, clr=0) {
    offset(delta=clr) polygon([[base_x-0.6,-rail_b/2],[base_x+rail_h,-rail_t/2],
                               [base_x+rail_h, rail_t/2],[base_x-0.6, rail_b/2]]);
}
module thread_shape(h, clr=0) {   // eccentric circle swept on a helix = a printable round thread
    linear_extrude(h, twist=-360*h/scr_p, slices=max(4,ceil(h/scr_p*32)))
        translate([scr_e/2,0]) circle(r=scr_d/2-scr_e/2+clr, $fn=40);
}
module ear_screw() {   // prints head down
    L = (t_th/2 - scr_head_h) - (-t_th/2+ten_t) + ten_t - 0.3;   // through outer wall + into the tab
    difference(){
        union(){
            cylinder(d=scr_head_d, h=scr_head_h, $fn=48);
            translate([0,0,scr_head_h-0.01]) intersection(){
                thread_shape(L);
                union(){ cylinder(d=scr_d+1, h=L-0.5, $fn=32);          // tip chamfered so it starts easily
                         translate([0,0,L-0.51]) cylinder(d1=scr_d+0.2, d2=scr_d-2*scr_e-0.2, h=0.51, $fn=32); }
            }
        }
        translate([-scr_head_d,-0.45,-0.01]) cube([2*scr_head_d,0.9,0.61]);   // screwdriver / coin slot in the head face
    }
}
module tenon2d() {
    x0=-t_th/2; x1=x0+ten_t; h=ten_h/2; c=ten_ch;
    polygon([[x0+c,-h],[x1,-h],[x1,h],[x0+c,h],[x0,h-c],[x0,-h+c]]);
}
module socket2d(extra=0) {   // tenon + clearance, extra roof clearance on the inner (bridged) side
    offset(delta=extra) union(){ offset(delta=sock_clr) tenon2d();
        translate([-(sock_roof_clr-sock_clr),0]) offset(delta=sock_clr) tenon2d(); }
}
module tip_chain_inner() {   // ear hook for the one-piece arm, kept flush with the INNER face so it prints flat
    n = 7;
    pts = concat([[0,0,arm_h2,t_th],[tip_to_bend,0,arm_h2-0.4,t_th]],
        [for (i=[1:n]) let(s=tip_drop_len*i/n, a=s/tip_drop_R*180/PI)
            [tip_to_bend+tip_drop_R*sin(a), -tip_drop_R*(1-cos(a)), arm_h2-0.4-0.8*i/n + (i==n?0.6:0), 3.3]]);
    for (i=[0:len(pts)-2]) hull(){
        for (p=[pts[i],pts[i+1]]) station(p[0],p[2],p[3],p[1],-t_th/2+p[3]/2);
    }
}
module temple_body(rail, one=false) {
    difference(){
        union(){
            hull(){ slab(hv_r+0.6,arm_h0,t_th); station(40,arm_h1,t_th); }
            hull(){ station(40,arm_h1,t_th); slab(joint_u,arm_h2,t_th); }
            // tenon for the swappable tip (flush with the inner face so it prints flat)
            if (!one) translate([0,0,joint_u-0.01]) linear_extrude(ten_len) tenon2d();
            else translate([0,0,joint_u-0.01]) tip_chain_inner();
            if (rail) {
                translate([0,0,rail_u0]) linear_extrude(rail_len) rail2d(t_th/2);
                translate([t_th/2-0.01,-rail_t/2,rail_u0-2]) cube([rail_h+1.2,rail_t,2.01]);
            }
        }
        // threaded hole for the ear-rest screw
        if (!one) translate([-t_th/2+ten_t+0.01,0,joint_u+scr_u]) rotate([0,-90,0]) thread_shape(ten_t+0.02, scr_clr);
        if (!one) translate([-t_th/2+ten_t+0.01,0,joint_u+scr_u]) rotate([0,-90,0]) cylinder(d1=scr_d+2*scr_clr+0.6,d2=scr_d-2*scr_e,h=0.6,$fn=32);
        for (u=slot_us) translate([-5,-slot_h/2,u-slot_l/2]) cube([10,slot_h,slot_l]);
    }
}
module hblock2d() {   // (x, z) about the bar: round on the inner side, square on the outer side
    union(){
        circle(r=hb_ring_r);
        translate([0,hc_z0]) square([hc_x1, hc_z1-hc_z0]);
    }
}
module arm_end2d() {   // the part that stays on the arm: open C
    difference(){
        hblock2d();
        circle(r=hb_bar_d/2+hc_clr);
        translate([0,-hc_slot]) square([10, 2*hc_slot]);           // open mouth, bar drops in
        translate([hc_split,hc_z0-1]) square([10, hc_z1-hc_z0+2]); // cap goes here
    }
}
module cap2d() {
    difference(){
        intersection(){ hblock2d(); union(){
            translate([0,-hc_slot]) square([10, 2*hc_slot]);
            translate([hc_split,hc_z0-1]) square([10, hc_z1-hc_z0+2]); } }
        circle(r=hb_bar_d/2+hc_clr);
    }
}
module xz_extrude(h) { translate([0,-h/2,0]) rotate([-90,0,0]) linear_extrude(h) mirror([0,1,0]) children(); }
module hinge_cap() {   // in arm-local coords
    difference(){
        xz_extrude(hb_clip_h-0.0) cap2d();
        translate([0,0,hc_scr_z]) rotate([0,90,0]) cylinder(d=hc_clear, h=20, $fn=24);
    }
}
module tongue2d() {   // (x, z) about the screw: round inside, square outer-front corner = the open stop
    intersection(){
        union(){
            circle(r=hv_r, $fn=48);
            translate([0,-hv_r]) square([hv_r, hv_r]);
            translate([-t_th/2,0]) square([t_th, hv_r+0.9]);
        }
        translate([-t_th/2,-20]) square([40,40]);   // flush with the arm's inner face so it prints flat
    }
}
module temple_R(rail=true, one=true, label="R") {   // local origin = hinge axis
    difference(){
        union(){
            xz_extrude(hv_tongue) tongue2d();
            rotate([pantos,0,0]) temple_body(rail, one);
        }
        // screw hole, teardrop pointing outward (= up when the arm prints)
        translate([0,10,0]) rotate([90,0,0]) linear_extrude(20) rotate(-90) teardrop2d(m3_clear);
        // near the screw the arm stays inside the slot
        translate([0,hv_tongue/2,0]) rotate([-90,0,0]) cylinder(r=hv_r+1.2, h=10);
        translate([0,-hv_tongue/2-10,0]) rotate([-90,0,0]) cylinder(r=hv_r+1.2, h=10);
        // R / L on the inside face so they can't be mixed up
        rotate([pantos,0,0]) multmatrix([[0,0,-1,-t_th/2+0.6],[0,1,0,0],[1,0,0,62],[0,0,0,1]])
            linear_extrude(0.7) mirror([label=="L"?1:0,0,0])
                text(label, size=4.5, halign="center", valign="center", font="Liberation Sans:style=Bold");
    }
}
function rail_on(side) = torch_rail == "both" || torch_rail == side;

// ------------------------------------------------ TIPS (local: u from joint face)
sock_len = ten_len + 0.6;
module tip_socket() {
    difference(){
        hull(){
            translate([-t_th/2-sock_roof_clr-sock_roof,-sock_box_h/2,0]) cube([t_th+sock_roof_clr+sock_roof,sock_box_h,sock_len]);
            station(sock_len+3,5.6,t_th);
        }
        translate([0,0,-0.01]) linear_extrude(ten_len+0.3) socket2d();
        hull(){ translate([0,0,-0.01]) linear_extrude(0.01) socket2d(0.6); translate([0,0,0.6]) linear_extrude(0.01) socket2d(); } // lead-in
        // screw: clearance through the outer wall, head sits in a recess on the outer face
        translate([-t_th/2+ten_t,0,scr_u]) rotate([0,90,0]) cylinder(d=scr_d+0.5,h=t_th,$fn=32);
        translate([t_th/2-scr_head_h,0,scr_u]) rotate([0,90,0]) cylinder(d=scr_head_d+0.4,h=2,$fn=48);
    }
}
module chain(pts) {  // pts = [[u,v,h,t]...], outer face kept flush at +t_th/2
    for (i=[0:len(pts)-2]) hull(){
        for (p=[pts[i],pts[i+1]]) station(p[0],p[2],p[3],p[1],t_th/2-p[3]/2);
    }
}
module tip_daily() {
    tip_socket();
    n = 7;
    pts = concat([[sock_len+3,0,5.6,t_th],[tip_to_bend,0,5.3,t_th]],
        [for (i=[1:n]) let(s=tip_drop_len*i/n, a=s/tip_drop_R*180/PI)
            [tip_to_bend+tip_drop_R*sin(a), -tip_drop_R*(1-cos(a)), 5.3-0.7*i/n + (i==n?0.6:0), 3.3]]);
    chain(pts);
}
module tip_sport() {
    tip_socket();
    pts = concat([[sock_len+3,0,5.6,t_th],[tip_to_bend,0,4.6,3.3]],
        [for (p=[80:-15:hook_end]) [tip_to_bend+hook_R*cos(p), -hook_R+hook_R*sin(p), 4.4, 3.3]],
        [[tip_to_bend+hook_R*cos(hook_end), -hook_R+hook_R*sin(hook_end), 5.2, 3.3]]);
    chain(pts);
}

// ------------------------------------------------ NOSE SADDLE (TPU)
module nose2d() {
    hull(){
        translate([0,sd_apex_y-sd_r]) circle(sd_r);
        for (s=[-1,1]) translate([s*(sd_r+sd_len*sin(sd_ang)), sd_apex_y-sd_r-sd_len*cos(sd_ang)]) circle(0.01);
    }
}
module nr2d(clr=0) { offset(delta=clr) polygon([[-nr_neck/2,0],[nr_neck/2,0],[nr_wide/2,nr_h],[-nr_wide/2,nr_h]]); } // (x, depth)
module nose_rail() {   // on the back face of the bridge, open at the bottom
    translate([0,nr_y0,T-0.01]) rotate([-90,0,0]) mirror([0,1,0]) linear_extrude(nr_y1-nr_y0) nr2d();
    translate([0,nr_y0+1.2,T+nr_h-0.01]) sphere(r=0.35,$fn=16);   // catch bump
}
module pad2d(s) {   // one pad, s = +1 right, -1 left
    translate([s*(np_gap/2+np_t/2), np_y]) rotate(s*np_frontal) square([np_t, np_len], center=true);
}
module back_face2d() { difference(){ face_outline2d(); both() translate([lens_cx,0]) offset(delta=-lens_overlap) lens2d(); } }
// Moulded bridge, built like an acetate frame: the walls of the nose opening themselves carry on backwards,
// leaning outward (splay) so the whole wall rests on the nose front-to-back, and the back of the frame
// ramps up into them. Stacked in 0.2 mm slices = the print layers; every slice sits inside the one below (no overhangs).
nb_H = 4.0;          // how far the bearing wall reaches behind the back face
nb_in = 1.6;         // ...and how far INTO the frame it starts (from ~layer 10 of 20), so frame and rest are one surface
nb_splay = 25;       // deg, wall leans back-and-out
nb_W0 = 4.5;         // ramp width where it starts (inside the frame), thins to nb_W1 at the crest
nb_W1 = 0.7;
nb_yc = -2; nb_ry = 14;
module nose_hole2d() { difference(){ translate([-16,-32]) square([32, TRACED_BRIDGE[0]+32.4]); face_outline2d(); } }
function nb_t(z) = (z - (Tf-nb_in)) / (nb_H + nb_in);          // 0 where it starts inside the frame, 1 at the crest
function nb_ease(t) = t*t*(2-t);   // starts vertical (blends into the frame wall), ends at full lean
function nb_wall(t) = nb_ease(t)*(nb_H+nb_in)*tan(nb_splay);
function nb_ry_t(t) = nb_ry*sqrt(1-t*t*0.85);
module nb_window(t) { translate([0,nb_yc]) scale([2.2,nb_ry_t(t)/10]) circle(r=10, $fn=64); }
// inside the frame: the nose opening wall already starts leaning back, so there is no vertical wall then a bump
module nose_chamfer() {
    n = round(nb_in/0.2);
    for (i=[0:n-1]) let(z=Tf-nb_in+i*0.2, t=nb_t(z+0.1))
        translate([0,0,z]) linear_extrude(0.2+0.02) intersection(){
            offset(delta=nb_wall(t)) nose_hole2d();
            nb_window(t);
        }
}
// above the frame: the same surface carries on into the rest
module nose_fins() {
    N = round(nb_H/0.2);
    for (i=[0:N-1]) let(z=Tf+i*0.2, t=nb_t(z+0.1), w=nb_W1+(nb_W0-nb_W1)*pow(1-t,1.6))
        translate([0,0,z-0.01]) linear_extrude(0.2+0.01) intersection(){
            difference(){
                offset(r=w) offset(delta=nb_wall(t)) nose_hole2d();
                offset(delta=nb_wall(t)) nose_hole2d();
            }
            back_face2d();
            nb_window(t);
        }
}
module bend_jig() {   // face-down cradle: sides rise 5 deg from the centre so the frame takes ~5 deg wrap each side when warmed at the bridge
    L = 170; W = 34; base = 6; ang = 5; r = 6;
    difference(){
        translate([-L/2,-W/2,0]) cube([L,W,base+L/2*tan(ang)+2]);
        // the V trough with a rounded bottom
        for (sd=[-1,1]) translate([0,0,base]) rotate([0,-sd*ang,0]) translate([sd>0?0:-L,-W,0]) cube([L,2*W,40]);
        translate([-15,-W,base-0.01]) cube([30,2*W,40]);
        // end stops keep it centred
    }
    for (sd=[-1,1]) translate([sd*(78.5)-(sd>0?0:3),-W/2,0]) cube([3,W,base+L/2*tan(ang)+5]);
}
// heat cover: sits on the jig, shields the rims and lenses, a window leaves only the bridge exposed
module bend_cover() {
    L = 170; W = 34; ztop = 6 + L/2*tan(5) + 2;   // jig top
    Lc = 154; Wc = 66; t = 2; win_x = 30; win_y = 52;
    translate([0,0,ztop]) difference(){
        union(){
            translate([-Lc/2,-Wc/2,0]) cube([Lc,Wc,t]);
            for (sd=[-1,1]) {
                translate([-Lc/2, sd>0 ? W/2+0.4 : -W/2-2.4, -6]) cube([Lc,2,6.01]);      // ribs hug the jig sides
                translate([-Lc/2, sd>0 ? Wc/2-2 : -Wc/2, -12]) cube([Lc,2,12.01]);          // skirts cover the rim edges
            }
        }
        translate([-win_x/2,-win_y/2,-20]) cube([win_x,win_y,40]);
        for (sd=[-1,1]) translate([sd*(win_x/2+4),0,t-0.6]) linear_extrude(1) text("FOIL", size=5, halign="center", valign="center");
    }
}
module saddle() {   // the nose piece (kept the old name so the part list still works)
    yk0 = 4.5;      // yoke bottom
    yb = nr_y0 - 1.5;  // floor below the rail end (takes the load)
    difference(){
        union(){
            // yoke behind the bridge
            translate([-5.5, yb, T]) cube([11, nr_y1-yb, nr_h+2.2]);
            // arms + pads, splayed toward the back
            translate([0,0,T]) linear_extrude(np_depth, scale=[np_splay,1]) {
                for (s=[-1,1]) {
                    pad2d(s);
                    hull(){ translate([s*3.5, yb+0.8]) circle(1.6);
                            intersection(){ pad2d(s); translate([-20, np_y+np_len/2-3.5]) square([40,4]); } }
                }
                hull(){ for (s=[-1,1]) translate([s*3.5, yb+0.8]) circle(1.6);
                        translate([-5.5, yb]) square([11, 2]); }
            }
        }
        // dovetail channel, open at the top, closed floor at the bottom
        translate([0,nr_y0,T-0.01]) rotate([-90,0,0]) mirror([0,1,0]) linear_extrude(20) nr2d(nr_clr);
        translate([0,nr_y0+1.2,T+nr_h+nr_clr]) sphere(r=0.45,$fn=16);   // catch dimple
    }
}

// ------------------------------------------------ MAGNETIC SUN CLIP
module sun_clip() {   // same outline as the front, holds a tinted lens over each eye
    z1 = -sc_standoff; z0 = z1 - sc_t;
    difference(){
        union(){
            translate([0,0,z0]) linear_extrude(sc_t) intersection(){
                difference(){ union(){ offset(delta=-0.6-(outline_inset-0.8)) polygon(TRACED_OUTER_S);
                    intersection(){ offset(delta=-0.6-(bar_inset-0.8)) polygon(TRACED_OUTER); translate([-100,bar_y]) square([200,100]); } }
                    polygon(TRACED_SLOT); }
                translate([-(xa-3),-100]) square([2*(xa-3),200]);
            }
            for (p=mags) translate([p[0],p[1],z1-0.01]) cylinder(r=sc_boss_r,h=sc_standoff-0.15+0.01);
            // lip over the brow: stops the clip tipping, the magnets hold it in
            for (k=[[-1.2, sc_t], [0.15, sc_t+sc_standoff+Tf*0.7]])
            translate([0,0,z0]) linear_extrude(k[1]) intersection(){
                difference(){ offset(delta=-(bar_inset-0.8)) offset(r=1.35) polygon(TRACED_OUTER); offset(delta=-(bar_inset-0.8)) offset(r=k[0]) polygon(TRACED_OUTER); }
                translate([-(xa-4),TRACED_BRIDGE[1]+6]) square([2*(xa-4),40]);
            }
        }
        both() translate([lens_cx,0,z0-1]) linear_extrude(sc_t+2) offset(delta=-1.4) lens2d();
        both() translate([lens_cx,0,z1-sc_rebate]) linear_extrude(sc_rebate+1) offset(delta=0.5) lens2d();
        for (p=mags) translate([p[0],p[1],-0.15-mag_depth]) cylinder(d=mag_d,h=mag_depth+1);
    }
}

// ------------------------------------------------ SIDE SHIELD (TPU), temple-local coords
module shield2d() {
    offset(r=2) offset(delta=-2) polygon([[4.5,10],[4.5,-6.5],[0.5,-9],[0.5,-22],[6,-26],
                                          [34,-24],[38,-12],[36,8],[30,10]]);
}
module shield_local() {   // temple-local: rides the rail on the outer face
    cw = rail_h + 1.6;   // carriage wall depth
    translate([t_th/2,0,0]) difference(){
        union(){
            translate([0.25,-4.8,sh_u0]) cube([cw,9.6,sh_L]);
            // shield plate on the outside of the carriage
            multmatrix([[0,0,1,0.25+cw-0.01],[0,1,0,0],[1,0,0,0],[0,0,0,1]]) linear_extrude(1.6) shield2d();
        }
        translate([0,0,sh_u0-1]) linear_extrude(sh_L+2) rail2d(0,0.15);
    }
}
module shield_print_R() {
    // plate face down
    translate([0,0,t_th/2+0.25+rail_h+1.6+1.6]) multmatrix([[0,0,1,0],[0,1,0,0],[-1,0,0,0],[0,0,0,1]]) shield_local();
}

// ------------------------------------------------ TORCH HOLDER (print coords, slides on the rail)
module torch_holder() {
    L = 16;
    cx = rail_h + 1.6 + 0.25 + torch_d/2 + ring_w - 0.8;
    difference(){
        union(){
            translate([0.25,-4.8,0]) cube([rail_h+1.6,9.6,L]);
            intersection(){
                translate([-50,-50,0]) cube([100,100,L]);
                translate([cx,0,L/2]) rotate([torch_tilt,0,0]) translate([0,0,-ring_len/2])
                difference(){
                    cylinder(r=torch_d/2+ring_w,h=ring_len,$fn=72);
                    translate([0,0,-1]) cylinder(r=torch_d/2,h=ring_len+2,$fn=72);
                    translate([0,0,-1]) linear_extrude(ring_len+2)
                        polygon([[0,0],[30,-30*tan(50)],[30,30*tan(50)]]);
                }
            }
        }
        translate([0,0,-1]) linear_extrude(L+2) rail2d(0,0.15);
    }
}

// ------------------------------------------------ fit tests and templates
module test_rim() {   // right half of the real front: checks lens fit and hinge
    intersection(){ front(); translate([0,-100,-1]) cube([200,200,50]); }
}

// ------------------------------------------------ SANDING / TUMBLING GUARD (dummy lens)
// Same outline and V ridge as the real lens: fills the groove and shields the lips while finishing.
module guard_plug(left=false) {
    hh = 1.5; n = 8;
    difference(){
        mirror([left?1:0,0,0]) union(){
            linear_extrude(2*hh) offset(delta=-lens_overlap-0.05) lens2d();
            for (i=[0:n-1]) let(z0=hh-0.6+i*1.2/n, zm=z0+0.6/n)
                translate([0,0,z0]) linear_extrude(1.2/n+0.01)
                    offset(delta=-abs(zm-hh)/0.6*(lens_overlap+0.05)) lens2d();
        }
        translate([0,0,2*hh-0.4]) linear_extrude(1) text(left?"L":"R", size=8, halign="center", valign="center");
    }
}
module lens_template() { lens2d(); translate([62,0]) offset(delta=0.3) lens2d(); }

// ------------------------------------------------ assembly
module temple_assembly(side) {
    r = rail_on(side);
    translate([xbar,hinge_y,za]) {
        temple_R(r, true, side=="right" ? "R" : "L");
        translate([-arm_off,0,0]) rotate([pantos,0,0]) {
            shield_local();
            if (r) translate([t_th/2,0,torch_u]) torch_holder();
        }
    }
}
module assembly() {
    color("DimGray") front();
    if (!SLIM) color("SteelBlue", 0.8) saddle();
    temple_assembly("right");
    mirror([1,0,0]) temple_assembly("left");
    color("Black",0.6) translate([0,0,-12]) sun_clip();
}

// ------------------------------------------------ print-ready placement (flat on the bed)
module on_bed_temple(r, left=false, one=false) {
    if (!left) rotate([0,-90,0]) temple_R(r, one, "R");
    else rotate([0,90,0]) mirror([1,0,0]) temple_R(r, one, "L");
}
module tip_print(which, left=false) {  // outer face down
    mirror([0, left ? 1 : 0, 0])   // a mirror in the bed plane = the left-hand part
    rotate([0,90,0]) translate([-t_th/2,0,0]) { if (which=="daily") tip_daily(); else tip_sport(); }
}

if (PART=="assembly") assembly();
if (PART=="front") front();
if (PART=="hinge_caps") for (i=[0:1]) translate([i*12,0,0]) rotate([0,90,0]) translate([-hc_x1,0,0]) hinge_cap();
if (PART=="bend_jig") bend_jig();
if (PART=="bend_cover") rotate([180,0,0]) translate([0,0,-(6+85*tan(5)+2+2)]) bend_cover();
if (PART=="hinge_keys") for (i=[0:3]) translate([i*7,0,0]) hinge_key();
if (PART=="arm_onepiece_R") translate([0,0,t_th/2]) on_bed_temple(rail_on("right"), false, true);
if (PART=="arm_onepiece_L") translate([0,0,t_th/2]) on_bed_temple(rail_on("left"), true, true);
if (PART=="temple_R") translate([0,0,t_th/2]) on_bed_temple(rail_on("right"));
if (PART=="temple_L") translate([0,0,t_th/2]) on_bed_temple(rail_on("left"), true);
if (PART=="tip_daily_R") tip_print("daily");
if (PART=="tip_daily_L") tip_print("daily", true);
if (PART=="tip_sport_R") tip_print("sport");
if (PART=="tip_sport_L") tip_print("sport", true);
if (PART=="guard_R") guard_plug();
if (PART=="guard_L") guard_plug(true);
if (PART=="ear_screw") ear_screw();
if (PART=="ear_screws") for (i=[0:3]) translate([i*9,0,0]) ear_screw();
if (PART=="saddle") translate([0,0,-T]) saddle();
if (PART=="sun_clip") translate([0,0,sc_standoff+sc_t]) sun_clip();
if (PART=="shield_R") shield_print_R();
if (PART=="shield_L") mirror([0,1,0]) shield_print_R();
if (PART=="torch_holder") torch_holder();
if (PART=="test_rim") test_rim();
if (PART=="lens_template") lens_template();
