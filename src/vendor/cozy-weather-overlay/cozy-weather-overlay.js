/*! cozy-weather-overlay — stylized village weather overlay (Web Component) */
const ASSETS = {"base":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201600%20900%22%3E%0A%3Cdefs%3E%0A%20%3ClinearGradient%20id%3D%22sky%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%239fc8dc%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23e5e7d4%22%2F%3E%3C%2FlinearGradient%3E%0A%20%3ClinearGradient%20id%3D%22field%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23a8c98a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%236f9b70%22%2F%3E%3C%2FlinearGradient%3E%0A%20%3ClinearGradient%20id%3D%22water%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23b9d9cb%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23729f91%22%2F%3E%3C%2FlinearGradient%3E%0A%3C%2Fdefs%3E%0A%3Crect%20width%3D%221600%22%20height%3D%22900%22%20fill%3D%22url(%23sky)%22%2F%3E%0A%3Ccircle%20cx%3D%221290%22%20cy%3D%22155%22%20r%3D%2276%22%20fill%3D%22%23fff1b5%22%20opacity%3D%22.62%22%2F%3E%0A%3Cpath%20d%3D%22M0%20510%20Q180%20350%20370%20470%20T760%20445%20T1160%20465%20T1600%20390%20V700%20H0Z%22%20fill%3D%22%239bb9a0%22%2F%3E%0A%3Cpath%20d%3D%22M0%20575%20Q220%20410%20440%20535%20T900%20505%20T1320%20520%20T1600%20465%20V740%20H0Z%22%20fill%3D%22%23779f86%22%2F%3E%0A%3Cpath%20d%3D%22M0%20650%20Q250%20570%20500%20635%20T1000%20610%20T1600%20625%20V900%20H0Z%22%20fill%3D%22url(%23field)%22%2F%3E%0A%3Cpath%20d%3D%22M0%20760%20Q280%20690%20570%20750%20T1100%20730%20T1600%20750%20V900%20H0Z%22%20fill%3D%22url(%23water)%22%20opacity%3D%22.9%22%2F%3E%0A%3Cg%20fill%3D%22none%22%20stroke%3D%22%23d9e9d5%22%20stroke-width%3D%225%22%20opacity%3D%22.55%22%3E%0A%20%3Cpath%20d%3D%22M0%20760%20Q280%20690%20570%20750%20T1100%20730%20T1600%20750%22%2F%3E%0A%20%3Cpath%20d%3D%22M0%20815%20Q260%20755%20520%20800%20T1060%20790%20T1600%20805%22%2F%3E%0A%20%3Cpath%20d%3D%22M0%20865%20Q260%20820%20540%20850%20T1100%20845%20T1600%20855%22%2F%3E%0A%3C%2Fg%3E%0A%3Cg%20fill%3D%22%23527d69%22%20opacity%3D%22.75%22%3E%0A%20%3Cpath%20d%3D%22M180%20580q-8-80%200-130q-45%2024-48%2070q-37-36-65-20q26%2052%2082%2068z%22%2F%3E%0A%20%3Cpath%20d%3D%22M1370%20550q-8-80%200-130q-45%2024-48%2070q-37-36-65-20q26%2052%2082%2068z%22%2F%3E%0A%20%3Cpath%20d%3D%22M1450%20570q-5-65%200-105q-35%2020-38%2055q-30-30-55-16q22%2042%2070%2055z%22%2F%3E%0A%3C%2Fg%3E%0A%3Cg%20fill%3D%22%23d9e5cf%22%20opacity%3D%22.45%22%3E%3Cpath%20d%3D%22M0%20570h1600v9H0z%22%2F%3E%3Cpath%20d%3D%22M0%20640h1600v5H0z%22%2F%3E%3C%2Fg%3E%0A%3C%2Fsvg%3E","clouds":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201600%20500%22%3E%0A%3Cdefs%3E%0A%20%20%3Cfilter%20id%3D%22softBlur%22%20x%3D%22-30%25%22%20y%3D%22-30%25%22%20width%3D%22160%25%22%20height%3D%22160%25%22%3E%0A%20%20%20%20%3CfeGaussianBlur%20stdDeviation%3D%2214%22%2F%3E%0A%20%20%3C%2Ffilter%3E%0A%3C%2Fdefs%3E%0A%3Cg%20filter%3D%22url(%23softBlur)%22%3E%0A%20%20%3Cellipse%20cx%3D%22320%22%20cy%3D%22190%22%20rx%3D%22340%22%20ry%3D%22110%22%20fill%3D%22%23425468%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%22760%22%20cy%3D%22150%22%20rx%3D%22380%22%20ry%3D%22120%22%20fill%3D%22%234d6176%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%221220%22%20cy%3D%22200%22%20rx%3D%22360%22%20ry%3D%22115%22%20fill%3D%22%233a4a5c%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%22520%22%20cy%3D%22230%22%20rx%3D%22300%22%20ry%3D%2290%22%20fill%3D%22%2356697d%22%20opacity%3D%22.8%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%221000%22%20cy%3D%22260%22%20rx%3D%22320%22%20ry%3D%2295%22%20fill%3D%22%2356697d%22%20opacity%3D%22.75%22%2F%3E%0A%3C%2Fg%3E%0A%3Cg%20filter%3D%22url(%23softBlur)%22%20opacity%3D%22.5%22%3E%0A%20%20%3Cellipse%20cx%3D%22400%22%20cy%3D%22110%22%20rx%3D%22220%22%20ry%3D%2260%22%20fill%3D%22%237c8ea0%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%22900%22%20cy%3D%2290%22%20rx%3D%22260%22%20ry%3D%2265%22%20fill%3D%22%238294a6%22%2F%3E%0A%3C%2Fg%3E%0A%3C%2Fsvg%3E","house":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20520%20420%22%3E%0A%3Cdefs%3E%0A%20%20%3ClinearGradient%20id%3D%22roofGrad%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23c27a5e%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%238a4f3c%22%2F%3E%0A%20%20%3C%2FlinearGradient%3E%0A%20%20%3ClinearGradient%20id%3D%22wallGrad%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%220%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23f1dcb6%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23e2c493%22%2F%3E%0A%20%20%3C%2FlinearGradient%3E%0A%20%20%3CradialGradient%20id%3D%22windowGlow%22%20cx%3D%22.5%22%20cy%3D%22.4%22%20r%3D%22.7%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23ffe9ad%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f4c768%22%2F%3E%0A%20%20%3C%2FradialGradient%3E%0A%20%20%3ClinearGradient%20id%3D%22doorGrad%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%239a6b4e%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%236e4b36%22%2F%3E%0A%20%20%3C%2FlinearGradient%3E%0A%3C%2Fdefs%3E%0A%0A%3Cellipse%20cx%3D%22260%22%20cy%3D%22400%22%20rx%3D%22230%22%20ry%3D%2218%22%20fill%3D%22%233c2f22%22%20opacity%3D%22.18%22%2F%3E%0A%0A%3Cpath%20d%3D%22M30%20200L260%2055L490%20200L470%20210L260%2080L50%20210Z%22%20fill%3D%22url(%23roofGrad)%22%2F%3E%0A%3Cpath%20d%3D%22M60%20205h400v20H60z%22%20fill%3D%22%237a4536%22%20opacity%3D%22.9%22%2F%3E%0A%0A%3Cpath%20d%3D%22M78%20220h364v160H78Z%22%20fill%3D%22url(%23wallGrad)%22%2F%3E%0A%3Cpath%20d%3D%22M78%20220h364v12H78Z%22%20fill%3D%22%23fff%22%20opacity%3D%22.25%22%2F%3E%0A%0A%3Crect%20x%3D%22340%22%20y%3D%2295%22%20width%3D%2230%22%20height%3D%2270%22%20rx%3D%223%22%20fill%3D%22%238a6050%22%2F%3E%0A%3Crect%20x%3D%22337%22%20y%3D%2290%22%20width%3D%2236%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%236e4b3c%22%2F%3E%0A%0A%3Crect%20x%3D%22112%22%20y%3D%22252%22%20width%3D%2280%22%20height%3D%22100%22%20rx%3D%226%22%20fill%3D%22%236e4b36%22%2F%3E%0A%3Crect%20x%3D%22120%22%20y%3D%22260%22%20width%3D%2264%22%20height%3D%2284%22%20rx%3D%223%22%20fill%3D%22url(%23windowGlow)%22%2F%3E%0A%3Cpath%20d%3D%22M152%20260v84M120%20302h64%22%20stroke%3D%22%236e4b36%22%20stroke-width%3D%225%22%2F%3E%0A%0A%3Crect%20x%3D%22300%22%20y%3D%22248%22%20width%3D%2296%22%20height%3D%2276%22%20rx%3D%226%22%20fill%3D%22%236e4b36%22%2F%3E%0A%3Crect%20x%3D%22308%22%20y%3D%22256%22%20width%3D%2280%22%20height%3D%2260%22%20rx%3D%223%22%20fill%3D%22url(%23windowGlow)%22%2F%3E%0A%3Cpath%20d%3D%22M348%20256v60M308%20286h80%22%20stroke%3D%22%236e4b36%22%20stroke-width%3D%225%22%2F%3E%0A%0A%3Cpath%20d%3D%22M212%20380v-80q0-22%2022-22h12q22%200%2022%2022v80Z%22%20fill%3D%22url(%23doorGrad)%22%2F%3E%0A%3Ccircle%20cx%3D%22260%22%20cy%3D%22340%22%20r%3D%223.5%22%20fill%3D%22%23f1dcb6%22%2F%3E%0A%3C%2Fsvg%3E","tree":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20420%20620%22%3E%0A%3Cdefs%3E%0A%20%20%3CradialGradient%20id%3D%22canopyMain%22%20cx%3D%22.35%22%20cy%3D%22.3%22%20r%3D%22.75%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%239fc488%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%22.6%22%20stop-color%3D%22%236f9b70%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%234f7a5c%22%2F%3E%0A%20%20%3C%2FradialGradient%3E%0A%20%20%3CradialGradient%20id%3D%22canopyDeep%22%20cx%3D%22.4%22%20cy%3D%22.35%22%20r%3D%22.75%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%237fae76%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23466b4f%22%2F%3E%0A%20%20%3C%2FradialGradient%3E%0A%20%20%3CradialGradient%20id%3D%22canopyHighlight%22%20cx%3D%22.5%22%20cy%3D%22.5%22%20r%3D%22.5%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23c9e2a8%22%20stop-opacity%3D%22.85%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23c9e2a8%22%20stop-opacity%3D%220%22%2F%3E%0A%20%20%3C%2FradialGradient%3E%0A%20%20%3ClinearGradient%20id%3D%22trunkGrad%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%220%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%235a4433%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%238a6a52%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%235a4433%22%2F%3E%0A%20%20%3C%2FlinearGradient%3E%0A%3C%2Fdefs%3E%0A%0A%3Cpath%20d%3D%22M205%20605C228%20495%20198%20390%20214%20270C222%20205%20206%20155%20200%20105%22%20fill%3D%22none%22%20stroke%3D%22url(%23trunkGrad)%22%20stroke-width%3D%2230%22%20stroke-linecap%3D%22round%22%2F%3E%0A%3Cpath%20d%3D%22M208%20360q78-58%20145-105M196%20265q-68-38-130-52M224%20445q88-48%20158-66%22%20fill%3D%22none%22%20stroke%3D%22url(%23trunkGrad)%22%20stroke-width%3D%2216%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.85%22%2F%3E%0A%0A%3Cg%3E%0A%20%20%3Ccircle%20cx%3D%22150%22%20cy%3D%22235%22%20r%3D%22112%22%20fill%3D%22url(%23canopyDeep)%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%22270%22%20cy%3D%22245%22%20r%3D%22104%22%20fill%3D%22url(%23canopyDeep)%22%20opacity%3D%22.9%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%22200%22%20cy%3D%22160%22%20r%3D%22118%22%20fill%3D%22url(%23canopyMain)%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2295%22%20cy%3D%22190%22%20r%3D%2286%22%20fill%3D%22url(%23canopyMain)%22%20opacity%3D%22.95%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%22300%22%20cy%3D%22175%22%20r%3D%2290%22%20fill%3D%22url(%23canopyMain)%22%20opacity%3D%22.95%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%22190%22%20cy%3D%22130%22%20r%3D%2270%22%20fill%3D%22url(%23canopyHighlight)%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%22110%22%20cy%3D%22165%22%20r%3D%2240%22%20fill%3D%22url(%23canopyHighlight)%22%20opacity%3D%22.7%22%2F%3E%0A%3C%2Fg%3E%0A%3C%2Fsvg%3E","wind":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201600%20900%22%3E%0A%3Cdefs%3E%0A%20%20%3ClinearGradient%20id%3D%22windGrad%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%220%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23eef6f4%22%20stop-opacity%3D%220%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23eef6f4%22%20stop-opacity%3D%22.9%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23eef6f4%22%20stop-opacity%3D%220%22%2F%3E%0A%20%20%3C%2FlinearGradient%3E%0A%20%20%3Cfilter%20id%3D%22windBlur%22%20x%3D%22-30%25%22%20y%3D%22-30%25%22%20width%3D%22160%25%22%20height%3D%22160%25%22%3E%0A%20%20%20%20%3CfeGaussianBlur%20stdDeviation%3D%223%22%2F%3E%0A%20%20%3C%2Ffilter%3E%0A%3C%2Fdefs%3E%0A%3Cg%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20filter%3D%22url(%23windBlur)%22%3E%0A%20%20%3Cpath%20d%3D%22M-80%20260C220%20160%20360%20360%20650%20240S1120%20170%201700%20250%22%20stroke%3D%22url(%23windGrad)%22%20stroke-width%3D%2212%22%20opacity%3D%22.6%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M-100%20420C240%20330%20410%20520%20760%20400S1260%20330%201700%20430%22%20stroke%3D%22url(%23windGrad)%22%20stroke-width%3D%228%22%20opacity%3D%22.5%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M-50%20650C250%20570%20480%20740%20800%20620S1290%20560%201680%20640%22%20stroke%3D%22url(%23windGrad)%22%20stroke-width%3D%229%22%20opacity%3D%22.45%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M280%20120q130-65%20210%200q-50%2065-140%2048%22%20stroke%3D%22url(%23windGrad)%22%20stroke-width%3D%225%22%20opacity%3D%22.55%22%2F%3E%0A%3C%2Fg%3E%0A%3C%2Fsvg%3E","leaves":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201600%20900%22%3E%0A%3Cdefs%3E%0A%20%20%3ClinearGradient%20id%3D%22trailGrad%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%220%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%239fc488%22%20stop-opacity%3D%220%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%239fc488%22%20stop-opacity%3D%22.55%22%2F%3E%0A%20%20%3C%2FlinearGradient%3E%0A%20%20%3Cfilter%20id%3D%22trailBlur%22%20x%3D%22-50%25%22%20y%3D%22-50%25%22%20width%3D%22200%25%22%20height%3D%22200%25%22%3E%0A%20%20%20%20%3CfeGaussianBlur%20stdDeviation%3D%226%22%2F%3E%0A%20%20%3C%2Ffilter%3E%0A%3C%2Fdefs%3E%0A%3Cg%3E%0A%20%20%3Cpath%20d%3D%22M60%20155q90%2010%20160%2015%22%20stroke%3D%22url(%23trailGrad)%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%20filter%3D%22url(%23trailBlur)%22%2F%3E%0A%20%20%3Cg%20transform%3D%22translate(228%20172)%20rotate(18)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M0%200q22-14%2040%200q-18%2016-40%200Z%22%20fill%3D%22%2380a96d%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%222%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M2%200h34%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%221.5%22%20opacity%3D%22.6%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%0A%20%20%3Cpath%20d%3D%22M480%20300q85%2025%20145%2035%22%20stroke%3D%22url(%23trailGrad)%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%20filter%3D%22url(%23trailBlur)%22%2F%3E%0A%20%20%3Cg%20transform%3D%22translate(632%20338)%20rotate(24)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M0%200q20-13%2036%200q-16%2014-36%200Z%22%20fill%3D%22%2380a96d%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%222%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M2%200h30%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%221.4%22%20opacity%3D%22.6%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%0A%20%20%3Cpath%20d%3D%22M980%20190q95%2015%20165%2020%22%20stroke%3D%22url(%23trailGrad)%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22%20filter%3D%22url(%23trailBlur)%22%2F%3E%0A%20%20%3Cg%20transform%3D%22translate(1152%20212)%20rotate(15)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M0%200q22-14%2040%200q-18%2016-40%200Z%22%20fill%3D%22%238fb679%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%222%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M2%200h34%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%221.5%22%20opacity%3D%22.6%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%0A%20%20%3Cpath%20d%3D%22M1230%20505q90%2020%20155%2030%22%20stroke%3D%22url(%23trailGrad)%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%20filter%3D%22url(%23trailBlur)%22%2F%3E%0A%20%20%3Cg%20transform%3D%22translate(1392%20540)%20rotate(20)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M0%200q20-13%2036%200q-16%2014-36%200Z%22%20fill%3D%22%2380a96d%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%222%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M2%200h30%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%221.4%22%20opacity%3D%22.6%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%0A%20%20%3Cpath%20d%3D%22M700%20680q85%2022%20150%2030%22%20stroke%3D%22url(%23trailGrad)%22%20stroke-width%3D%229%22%20stroke-linecap%3D%22round%22%20filter%3D%22url(%23trailBlur)%22%2F%3E%0A%20%20%3Cg%20transform%3D%22translate(857%20715)%20rotate(26)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M0%200q20-13%2036%200q-16%2014-36%200Z%22%20fill%3D%22%238fb679%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%222%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M2%200h30%22%20stroke%3D%22%235d8b62%22%20stroke-width%3D%221.4%22%20opacity%3D%22.6%22%2F%3E%0A%20%20%3C%2Fg%3E%0A%3C%2Fg%3E%0A%3C%2Fsvg%3E","rain":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201600%20900%22%3E%0A%3Cdefs%3E%0A%20%20%3ClinearGradient%20id%3D%22streakGrad%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23eaf6ff%22%20stop-opacity%3D%220%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%22.3%22%20stop-color%3D%22%23eaf6ff%22%20stop-opacity%3D%22.95%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23cfe8f7%22%20stop-opacity%3D%22.12%22%2F%3E%0A%20%20%3C%2FlinearGradient%3E%0A%20%20%3Cfilter%20id%3D%22streakBlur%22%20x%3D%22-60%25%22%20y%3D%22-60%25%22%20width%3D%22220%25%22%20height%3D%22220%25%22%3E%0A%20%20%20%20%3CfeGaussianBlur%20stdDeviation%3D%221.1%22%2F%3E%0A%20%20%3C%2Ffilter%3E%0A%20%20%3Cpattern%20id%3D%22dropsFar%22%20width%3D%22170%22%20height%3D%22230%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate(9)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M30%20-30%20L20%2070%22%20stroke%3D%22url(%23streakGrad)%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.5%22%20filter%3D%22url(%23streakBlur)%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M100%2020%20L92%20130%22%20stroke%3D%22url(%23streakGrad)%22%20stroke-width%3D%221.6%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.38%22%20filter%3D%22url(%23streakBlur)%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M140%20-45%20L134%2025%22%20stroke%3D%22url(%23streakGrad)%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.32%22%2F%3E%0A%20%20%3C%2Fpattern%3E%0A%20%20%3Cpattern%20id%3D%22dropsMid%22%20width%3D%22120%22%20height%3D%22170%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate(11)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M20%20-35%20L10%2085%22%20stroke%3D%22url(%23streakGrad)%22%20stroke-width%3D%222.8%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.72%22%20filter%3D%22url(%23streakBlur)%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M70%2015%20L60%20120%22%20stroke%3D%22url(%23streakGrad)%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.55%22%20filter%3D%22url(%23streakBlur)%22%2F%3E%0A%20%20%3C%2Fpattern%3E%0A%20%20%3Cpattern%20id%3D%22dropsNear%22%20width%3D%2295%22%20height%3D%22150%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate(13)%22%3E%0A%20%20%20%20%3Cpath%20d%3D%22M14%20-40%20L4%20110%22%20stroke%3D%22url(%23streakGrad)%22%20stroke-width%3D%223.6%22%20stroke-linecap%3D%22round%22%20filter%3D%22url(%23streakBlur)%22%2F%3E%0A%20%20%20%20%3Cpath%20d%3D%22M55%2010%20L46%20130%22%20stroke%3D%22url(%23streakGrad)%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%20opacity%3D%22.82%22%20filter%3D%22url(%23streakBlur)%22%2F%3E%0A%20%20%3C%2Fpattern%3E%0A%20%20%3CradialGradient%20id%3D%22puddleGrad%22%20cx%3D%22.5%22%20cy%3D%22.5%22%20r%3D%22.5%22%3E%0A%20%20%20%20%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23eaf6ff%22%20stop-opacity%3D%22.55%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%22.7%22%20stop-color%3D%22%23cfe8f7%22%20stop-opacity%3D%22.2%22%2F%3E%0A%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23cfe8f7%22%20stop-opacity%3D%220%22%2F%3E%0A%20%20%3C%2FradialGradient%3E%0A%3C%2Fdefs%3E%0A%3Crect%20width%3D%221600%22%20height%3D%22900%22%20fill%3D%22url(%23dropsFar)%22%2F%3E%0A%3Crect%20width%3D%221600%22%20height%3D%22900%22%20fill%3D%22url(%23dropsMid)%22%2F%3E%0A%3Crect%20width%3D%221600%22%20height%3D%22900%22%20fill%3D%22url(%23dropsNear)%22%2F%3E%0A%3Cg%3E%0A%20%20%3Cellipse%20cx%3D%22230%22%20cy%3D%22800%22%20rx%3D%2250%22%20ry%3D%229%22%20fill%3D%22url(%23puddleGrad)%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%22230%22%20cy%3D%22800%22%20rx%3D%2227%22%20ry%3D%225%22%20fill%3D%22none%22%20stroke%3D%22%23eaf6ff%22%20stroke-width%3D%221.6%22%20opacity%3D%22.45%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%22760%22%20cy%3D%22845%22%20rx%3D%2264%22%20ry%3D%2211%22%20fill%3D%22url(%23puddleGrad)%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%22760%22%20cy%3D%22845%22%20rx%3D%2235%22%20ry%3D%226%22%20fill%3D%22none%22%20stroke%3D%22%23eaf6ff%22%20stroke-width%3D%221.6%22%20opacity%3D%22.4%22%2F%3E%0A%20%20%3Cellipse%20cx%3D%221280%22%20cy%3D%22790%22%20rx%3D%2244%22%20ry%3D%228%22%20fill%3D%22url(%23puddleGrad)%22%2F%3E%0A%3C%2Fg%3E%0A%3C%2Fsvg%3E","lightning":"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201600%20900%22%3E%0A%3Cdefs%3E%0A%20%20%3Cfilter%20id%3D%22boltGlow%22%20x%3D%22-150%25%22%20y%3D%22-150%25%22%20width%3D%22400%25%22%20height%3D%22400%25%22%3E%0A%20%20%20%20%3CfeGaussianBlur%20stdDeviation%3D%2220%22%2F%3E%0A%20%20%3C%2Ffilter%3E%0A%3C%2Fdefs%3E%0A%3Cpath%20d%3D%22M1110%20100L985%20365h120l-165%20320%2070-260H900Z%22%20fill%3D%22%23eaf4ff%22%20filter%3D%22url(%23boltGlow)%22%20opacity%3D%22.8%22%2F%3E%0A%3Cpath%20d%3D%22M1110%20100L985%20365h120l-165%20320%2070-260H900Z%22%20fill%3D%22%23fff8d8%22%2F%3E%0A%3Cpath%20d%3D%22M1110%20100L985%20365h120l-165%20320%2070-260H900Z%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%226%22%20stroke-linejoin%3D%22round%22%20opacity%3D%22.9%22%2F%3E%0A%3Cpath%20d%3D%22M985%20365l-110%2090M1105%20365l95%2075M1160%20300l75%2015%22%20stroke%3D%22%23dceaff%22%20stroke-width%3D%225%22%20fill%3D%22none%22%20opacity%3D%22.6%22%20filter%3D%22url(%23boltGlow)%22%2F%3E%0A%3Cpath%20d%3D%22M985%20365l-110%2090M1105%20365l95%2075M1160%20300l75%2015%22%20stroke%3D%22%23eaf4ff%22%20stroke-width%3D%223%22%20fill%3D%22none%22%20opacity%3D%22.75%22%2F%3E%0A%3C%2Fsvg%3E"};
const MODES = ['off', 'wind', 'rain', 'storm'];

// WMO weather interpretation codes (used by Open-Meteo and others).
const STORM_CODES = [95, 96, 99];
const HEAVY_RAIN_CODES = [63, 65, 66, 67, 81, 82];

/**
 * Convert raw weather readings into one of: 'off' | 'wind' | 'rain' | 'storm'.
 * Priority: storm > rain > wind > off.
 *
 * @param {object} data
 * @param {number} [data.weatherCode]    WMO code
 * @param {number} [data.precipitation]  mm per hour
 * @param {number} [data.windSpeed]      km/h
 * @param {number} [data.windGusts]      km/h
 * @param {object} [opts]
 * @param {number} [opts.windKmh=40]     wind speed that triggers 'wind'
 * @param {number} [opts.gustKmh=60]     gust speed that triggers 'wind'
 * @param {number} [opts.rainMm=2.5]     precipitation that triggers 'rain'
 */
function modeFromWeather(data = {}, opts = {}) {
  const windKmh = opts.windKmh ?? 40;
  const gustKmh = opts.gustKmh ?? 60;
  const rainMm = opts.rainMm ?? 2.5;

  const code = Number(data.weatherCode);
  const rain = Number(data.precipitation);
  const wind = Number(data.windSpeed);
  const gust = Number(data.windGusts);

  if (STORM_CODES.includes(code)) return 'storm';
  if (HEAVY_RAIN_CODES.includes(code) || (Number.isFinite(rain) && rain >= rainMm)) return 'rain';
  if ((Number.isFinite(wind) && wind >= windKmh) || (Number.isFinite(gust) && gust >= gustKmh)) return 'wind';
  return 'off';
}

const SCENERY = ['full', 'light', 'off'];
const TAG = 'cozy-weather-overlay';

const STYLE = `
:host{position:fixed;inset:0;display:block;z-index:var(--cozy-weather-z,9999);pointer-events:none;overflow:hidden}
:host([hidden]){display:none}

.root{--i:1;position:absolute;inset:0;overflow:hidden;opacity:0;visibility:hidden;
  transition:opacity .7s ease,visibility 0s linear .7s}
.root:not([data-weather="off"]){opacity:1;visibility:visible;transition:opacity .7s ease,visibility 0s}

img{position:absolute;display:block;max-width:none;object-fit:cover;opacity:0;
  transition:opacity .7s ease;user-select:none;-webkit-user-drag:none}

/* Geometry. Moving layers are oversized so their drift never reveals an edge. */
.base,.lightning{inset:0;width:100%;height:100%}
.clouds,.wind,.leaves{top:0;left:-6%;width:112%;height:100%}
.rain{top:-4%;left:0;width:100%;height:108%}
.house{left:18%;bottom:2%;width:23%;height:40%;object-fit:contain}
.tree{left:-4%;bottom:0;width:28%;height:68%;object-fit:contain}

/* Scenery: full = base + house + tree, light = base only, off = none. */
.root[data-scenery="full"]:not([data-weather="off"]) .base,
.root[data-scenery="light"]:not([data-weather="off"]) .base{opacity:var(--cozy-weather-scenery-opacity,.22)}
.root[data-scenery="full"]:not([data-weather="off"]) .house,
.root[data-scenery="full"]:not([data-weather="off"]) .tree{opacity:var(--cozy-weather-prop-opacity,.8)}

/* Weather layers, scaled by --i (intensity 0..1). */
.root[data-weather="wind"] .wind,
.root[data-weather="wind"] .leaves{opacity:calc(.85 * var(--i))}
.root[data-weather="rain"] .rain{opacity:calc(.68 * var(--i))}
.root[data-weather="rain"] .clouds{opacity:calc(.4 * var(--i))}
.root[data-weather="storm"] .rain{opacity:calc(.78 * var(--i))}
.root[data-weather="storm"] .clouds{opacity:calc(.62 * var(--i))}
.root[data-weather="storm"] .lightning{--flash:calc(.9 * var(--i));animation:cw-flash 7s infinite}

.wind{animation:cw-flow 8s ease-in-out infinite alternate}
.leaves{animation:cw-leaf 9s ease-in-out infinite alternate}
.rain{animation:cw-rain .55s linear infinite}
.clouds{animation:cw-cloud 38s linear infinite alternate}
.root[data-weather="off"] img{animation-play-state:paused}

@keyframes cw-flow{from{transform:translateX(-2%)}to{transform:translateX(3%)}}
@keyframes cw-leaf{0%{transform:translate(-2%,-1%) rotate(-2deg)}100%{transform:translate(3%,2%) rotate(3deg)}}
@keyframes cw-rain{from{transform:translateY(-2%)}to{transform:translateY(2%)}}
@keyframes cw-cloud{from{transform:translateX(-2%)}to{transform:translateX(2%)}}
@keyframes cw-flash{0%,88%,91%,100%{opacity:0}89%{opacity:var(--flash)}90%{opacity:calc(var(--flash) * .17)}}

/* Respect the user's motion setting. This also removes the lightning flash. */
@media (prefers-reduced-motion:reduce){
  img{animation:none!important;transition:none!important}
  .root{transition:none!important}
}
`;

const img = (cls) => `<img class="${cls}" alt="" draggable="false" src="${ASSETS[cls]}">`;

const TEMPLATE = `<style>${STYLE}</style>
<div class="root" part="root" data-weather="off" data-scenery="full" aria-hidden="true">
${['base', 'clouds', 'house', 'tree', 'wind', 'leaves', 'rain', 'lightning'].map(img).join('\n')}
</div>`;

// Safe to import on the server (SSR / Nuxt): the class only extends HTMLElement when it exists.
const BaseElement = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

class CozyWeatherOverlay extends BaseElement {
  static get observedAttributes() {
    return ['mode', 'intensity', 'scenery', 'disabled'];
  }

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = TEMPLATE;
    this._root = shadow.querySelector('.root');
    this._mode = 'off';
  }

  connectedCallback() {
    this.setAttribute('aria-hidden', 'true');
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  get mode() {
    const v = String(this.getAttribute('mode') || 'off').toLowerCase();
    return MODES.includes(v) ? v : 'off';
  }
  set mode(v) {
    this.setAttribute('mode', v);
  }

  get intensity() {
    const n = parseFloat(this.getAttribute('intensity'));
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 1;
  }
  set intensity(v) {
    this.setAttribute('intensity', v);
  }

  get scenery() {
    const v = String(this.getAttribute('scenery') || 'full').toLowerCase();
    return SCENERY.includes(v) ? v : 'full';
  }
  set scenery(v) {
    this.setAttribute('scenery', v);
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }
  set disabled(v) {
    v ? this.setAttribute('disabled', '') : this.removeAttribute('disabled');
  }

  _sync() {
    const root = this._root;
    if (!root) return;
    const mode = this.disabled ? 'off' : this.mode;
    root.dataset.weather = mode;
    root.dataset.scenery = this.scenery;
    root.style.setProperty('--i', String(this.intensity));

    if (mode !== this._mode) {
      const previous = this._mode;
      this._mode = mode;
      this.dispatchEvent(new CustomEvent('weather-change', { detail: { mode, previous } }));
    }
  }
}

function defineCozyWeatherOverlay(tag = TAG) {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) {
    customElements.define(tag, CozyWeatherOverlay);
  }
}

defineCozyWeatherOverlay();

export { CozyWeatherOverlay, defineCozyWeatherOverlay, modeFromWeather };
