/* astro.js – सिद्धांत ज्योतिषालय नोटपॅड
   पंचांग आणि जन्मकुंडलीचे गणित. हा कोड आपला स्वतःचा आहे.
   गणितासाठी "Astronomy Engine" (MIT परवाना, Don Cross) वापरली आहे – THIRD-PARTY-NOTICES.txt पाहा. */
(function (g) {
  'use strict';
  const A = g.Astronomy || require('astronomy-engine');
  const mod = x => ((x % 360) + 360) % 360;
  const DEG = Math.PI / 180;

  /* ---------- नावे (मराठी) ---------- */
  const N = {
    rashi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तूळ', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
    nak: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्ष', 'आर्द्रा', 'पुनर्वसू', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूळ', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शततारका', 'पूर्वा भाद्रपदा', 'उत्तरा भाद्रपदा', 'रेवती'],
    yoga: ['विष्कंभ', 'प्रीती', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगंड', 'सुकर्मा', 'धृती', 'शूल', 'गंड', 'वृद्धी', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धी', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इंद्र', 'वैधृती'],
    tithi: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'],
    karana: ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टी (भद्रा)'],
    karanaFixed: ['शकुनी', 'चतुष्पाद', 'नाग'],
    month: ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'],
    vara: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    samv: ['प्रभव', 'विभव', 'शुक्ल', 'प्रमोद', 'प्रजापती', 'अंगिरा', 'श्रीमुख', 'भाव', 'युवा', 'धाता', 'ईश्वर', 'बहुधान्य', 'प्रमाथी', 'विक्रम', 'वृष', 'चित्रभानू', 'सुभानू', 'तारण', 'पार्थिव', 'व्यय', 'सर्वजित', 'सर्वधारी', 'विरोधी', 'विकृती', 'खर', 'नंदन', 'विजय', 'जय', 'मन्मथ', 'दुर्मुख', 'हेमलंबी', 'विलंबी', 'विकारी', 'शार्वरी', 'प्लव', 'शुभकृत', 'शोभकृत', 'क्रोधी', 'विश्वावसू', 'पराभव', 'प्लवंग', 'कीलक', 'सौम्य', 'साधारण', 'विरोधकृत', 'परिधावी', 'प्रमादी', 'आनंद', 'राक्षस', 'नल', 'पिंगल', 'कालयुक्त', 'सिद्धार्थी', 'रौद्र', 'दुर्मती', 'दुंदुभी', 'रुधिरोद्गारी', 'रक्ताक्षी', 'क्रोधन', 'अक्षय'],
    graha: ['सूर्य', 'चंद्र', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनी', 'राहू', 'केतू'],
    ab: ['सू', 'चं', 'मं', 'बु', 'गु', 'शु', 'श', 'रा', 'के']
  };
  const BODIES = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

  /* ---------- मूलभूत गणित ---------- */
  // लाहिरी अयनांश (अंदाजे सूत्र, J2000 ला २३.८५७°)
  const ayan = t => { const T = t.tt / 36525; return 23.857 + (5028.796195 * T + 1.1054348 * T * T) / 3600; };
  // ग्रहाचे सायन (tropical) रेखांश – ग्रहण-तारखेचे विषुववृत्त
  function lonT(body, t) {
    const v = body === 'Moon' ? A.GeoMoon(t) : A.GeoVector(body, t, true);
    return mod(A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t), v)).lon);
  }
  const sid = (body, t) => mod(lonT(body, t) - ayan(t));
  // राहू (सरासरी नोड), सायन
  function nodeT(t) {
    const T = t.tt / 36525;
    return mod(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441 - T * T * T * T / 60616000);
  }
  // लग्न (सायन)
  function ascT(t, lat, lon) {
    const th = mod(A.SiderealTime(t) * 15 + lon) * DEG, f = lat * DEG;
    const T = t.tt / 36525, eps = (23.439291 - 0.0130042 * T) * DEG;
    return mod(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(f) * Math.sin(eps))) / DEG);
  }
  const mk = d => A.MakeTime(d instanceof Date ? d : new Date(d));

  // f(t) वाढणारा कोन; u = एका भागाचा आकार; t0 पासून चालू भाग कधी संपतो ते शोधतो
  function segEnd(f, u, t0) {
    const idx = Math.floor(f(mk(t0)) / u), w = ms => mod(f(mk(new Date(ms))) - idx * u);
    let a = t0.getTime(), b = a;
    for (let i = 0; i < 400; i++) { b = a + 15 * 60000; const x = w(b); if (x >= u && x < 180) break; a = b; }
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2, x = w(m); if (x >= u && x < 180) b = m; else a = m; }
    return { idx, end: new Date(b) };
  }
  // चालू आणि पुढचा भाग (दोन्हींच्या समाप्तीसह)
  function segs(f, u, t0) {
    const s1 = segEnd(f, u, t0), s2 = segEnd(f, u, new Date(s1.end.getTime() + 60000));
    return [{ idx: s1.idx % Math.round(360 / u), end: s1.end }, { idx: s2.idx % Math.round(360 / u), end: s2.end }];
  }

  /* ---------- पंचांग ---------- */
  const tithiName = n => { const p = n < 15 ? 'शुक्ल' : 'कृष्ण'; return p + ' ' + (n === 14 ? 'पौर्णिमा' : n === 29 ? 'अमावस्या' : N.tithi[n % 15]); };
  const karanaName = k => k === 0 ? 'किंस्तुघ्न' : k >= 57 ? N.karanaFixed[k - 57] : N.karana[(k - 1) % 7];
  const RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], GULI = [7, 6, 5, 4, 3, 2, 1]; // रवि..शनि

  function lunarMonth(t0) {
    const s = A.SearchMoonPhase(0, t0, -40).date, e = A.SearchMoonPhase(0, t0, 40).date;
    const rs = Math.floor(sid('Sun', mk(s)) / 30), re = Math.floor(sid('Sun', mk(e)) / 30);
    const ps = A.SearchMoonPhase(0, new Date(s.getTime() - 86400000), -40).date;
    const rp = Math.floor(sid('Sun', mk(ps)) / 30);
    const adhik = rs === re, nija = !adhik && rp === rs; // मागचा महिना अधिक होता
    const idx = (rs + 1) % 12;
    return { idx, adhik, nija, name: (adhik ? 'अधिक ' : nija ? 'निज ' : '') + N.month[idx] };
  }

  function panchang(ds, lat, lon, tz) {
    tz = tz == null ? 330 : tz;
    const [y, m, d] = ds.split('-').map(Number);
    const start = new Date(Date.UTC(y, m - 1, d) - tz * 60000), obs = new A.Observer(lat, lon, 0);
    const sr = A.SearchRiseSet('Sun', obs, +1, start, 1), ss = sr && A.SearchRiseSet('Sun', obs, -1, sr.date, 1);
    if (!sr || !ss) return null;
    const t0 = sr.date, wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const fT = t => mod(lonT('Moon', t) - lonT('Sun', t)), fN = t => sid('Moon', t), fY = t => mod(sid('Sun', t) + sid('Moon', t));
    const tg = segs(fT, 12, t0), ng = segs(fN, 360 / 27, t0), yg = segs(fY, 360 / 27, t0), kg = segs(fT, 6, t0);
    const ms = mk(t0), moonS = sid('Moon', ms), sunS = sid('Sun', ms), nu = 360 / 27;
    const lm = lunarMonth(t0);
    const shaka = (lm.idx >= 9 && m <= 4) ? y - 79 : y - 78;
    const day = (ss.date - sr.date) / 8, at = k => new Date(sr.date.getTime() + day * (k - 1)), rng = k => ({ from: at(k), to: at(k + 1) });
    const dm = (ss.date - sr.date) / 15;
    return {
      date: ds, lat, lon, tz, start,
      vara: N.vara[wd], sunrise: sr.date, sunset: ss.date,
      tithi: tg.map(s => ({ name: tithiName(s.idx), end: s.end })),
      nak: ng.map(s => ({ name: N.nak[s.idx], end: s.end })),
      nakPada: Math.floor((moonS % nu) / (nu / 4)) + 1,
      yoga: yg.map(s => ({ name: N.yoga[s.idx], end: s.end })),
      karana: kg.map(s => ({ name: karanaName(s.idx), end: s.end })),
      moonRashi: N.rashi[Math.floor(moonS / 30)], sunRashi: N.rashi[Math.floor(sunS / 30)],
      month: lm.name, paksha: tg[0].idx < 15 ? 'शुक्ल' : 'कृष्ण',
      shaka, samv: N.samv[(shaka + 11) % 60],
      rahu: rng(RAHU[wd]), yama: rng(YAMA[wd]), guli: rng(GULI[wd]),
      abhijit: { from: new Date(sr.date.getTime() + dm * 7), to: new Date(sr.date.getTime() + dm * 8) }
    };
  }

  /* ---------- जन्मकुंडली ---------- */
  function kundli(ds, ts, lat, lon, tz) {
    tz = tz == null ? 330 : tz;
    const [y, m, d] = ds.split('-').map(Number), [hh, mm] = ts.split(':').map(Number);
    const utc = new Date(Date.UTC(y, m - 1, d, hh, mm) - tz * 60000), t = mk(utc), ay = ayan(t), nu = 360 / 27;
    const mkp = (name, ab, l, retro) => ({ name, ab, lon: l, rashi: Math.floor(l / 30), deg: l % 30, nak: Math.floor(l / nu), pada: Math.floor((l % nu) / (nu / 4)) + 1, retro });
    const L = mkp('लग्न', 'ल', mod(ascT(t, lat, lon) - ay), false);
    const pl = BODIES.map((b, i) => {
      const l = sid(b, t); let r = false;
      if (b !== 'Sun' && b !== 'Moon') { const a = sid(b, mk(new Date(utc.getTime() - 43200000))), c = sid(b, mk(new Date(utc.getTime() + 43200000))); r = ((c - a + 540) % 360 - 180) < 0; }
      return mkp(N.graha[i], N.ab[i], l, r);
    });
    const rahu = mod(nodeT(t) - ay);
    pl.push(mkp(N.graha[7], N.ab[7], rahu, true), mkp(N.graha[8], N.ab[8], mod(rahu + 180), true));
    pl.forEach(p => p.house = (p.rashi - L.rashi + 12) % 12 + 1);
    const moon = pl[1];
    return { date: ds, time: ts, lat, lon, tz, ayanamsa: ay, lagna: L, planets: pl, moon, janmaRashi: N.rashi[moon.rashi], janmaNak: N.nak[moon.nak] };
  }

  /* ---------- गावे (अक्षांश, रेखांश – अंदाजे; सार्वजनिक भौगोलिक माहिती) ---------- */
  const P = `कोल्हापूर 16.705 74.243|कुरुंदवाड 16.677 74.593|शिरोळ 16.738 74.600|जयसिंगपूर 16.774 74.556|इचलकरंजी 16.691 74.459|हातकणंगले 16.727 74.437|गडहिंग्लज 16.225 74.349|कागल 16.576 74.314|सांगली 16.855 74.565|मिरज 16.822 74.646|तासगाव 17.037 74.601|इस्लामपूर 17.045 74.267|विटा 17.272 74.540|सातारा 17.680 74.018|कराड 17.288 74.182|वाई 17.950 73.890|महाबळेश्वर 17.924 73.658|फलटण 17.992 74.434|पुणे 18.520 73.857|पिंपरी-चिंचवड 18.629 73.800|बारामती 18.151 74.577|सोलापूर 17.660 75.906|पंढरपूर 17.678 75.332|अक्कलकोट 17.527 76.205|बार्शी 18.233 75.693|रत्नागिरी 16.990 73.312|चिपळूण 17.530 73.512|सावंतवाडी 15.906 73.822|कणकवली 16.264 73.712|कुडाळ 16.012 73.689|मालवण 16.060 73.468|मुंबई 19.076 72.878|ठाणे 19.218 72.978|कल्याण 19.243 73.130|वसई 19.391 72.839|पनवेल 18.989 73.110|अलिबाग 18.641 72.872|पालघर 19.697 72.765|नाशिक 19.998 73.790|मालेगाव 20.555 74.525|शिर्डी 19.766 74.477|अहिल्यानगर (अहमदनगर) 19.095 74.749|धुळे 20.902 74.775|जळगाव 21.007 75.563|छत्रपती संभाजीनगर (औरंगाबाद) 19.876 75.343|जालना 19.841 75.881|बीड 18.989 75.756|धाराशिव (उस्मानाबाद) 18.186 76.040|लातूर 18.408 76.560|नांदेड 19.138 77.321|परभणी 19.268 76.771|हिंगोली 19.718 77.150|अकोला 20.709 77.002|अमरावती 20.933 77.752|यवतमाळ 20.390 78.131|वाशीम 20.111 77.133|बुलढाणा 20.531 76.184|वर्धा 20.745 78.602|नागपूर 21.146 79.088|भंडारा 21.167 79.650|गोंदिया 21.460 80.192|चंद्रपूर 19.962 79.296|गडचिरोली 20.185 80.000|पणजी 15.499 73.828|मडगाव 15.270 73.958|बेळगाव 15.850 74.498|हुबळी 15.364 75.124|विजयपूर (विजापूर) 16.830 75.710|कलबुर्गी (गुलबर्गा) 17.330 76.835|बेंगळुरू 12.972 77.594|हैदराबाद 17.385 78.487|चेन्नई 13.083 80.270|कोलकाता 22.573 88.364|दिल्ली 28.614 77.209|अहमदाबाद 23.023 72.572|सुरत 21.170 72.831|वडोदरा 22.307 73.181|राजकोट 22.304 70.802|इंदूर 22.720 75.858|उज्जैन 23.179 75.785|भोपाळ 23.260 77.413|जयपूर 26.912 75.787|लखनौ 26.847 80.947|वाराणसी 25.317 82.973|पाटणा 25.594 85.137`
    .split('|').map(s => { const a = s.split(' '), lon = +a.pop(), lat = +a.pop(); return { n: a.join(' '), lat, lon }; });

  const api = { panchang, kundli, places: P, names: N, ayan: t => ayan(mk(t)) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.AS = api;
})(typeof window !== 'undefined' ? window : globalThis);
