// 第6章（晩年 60〜69歳）シナリオデータと章ロジック（第170節・v2.45）
// step の書式は story-ch1.js 〜 story-ch5.js と共通。追加ステップ:
// {ch6skip:true} … その年の残りを年次スキップ精算して翌年へ進む（代表シーズン方式・第2〜5章と同じ）
// {endChapter6:true} … 第6章の終了画面へ（現役続行）
// {endChapter6retire:true} … 引退を選んだ場合の早期エンディング画面へ（第6章版）
// 晩年の体の変化（設計書1.7）:
// ・戦闘時の体力上限はピーク比70%（game.js の startBattle で章補正。第5章の80%からさらに低下）
// ・ケア・休養の回復量は第5章よりさらに低下、試合後の疲労増（game.js で第6章分を上乗せ）
// ・代わりに読み・指導力・名声の効きは達人域。セミナー集客補正は全章最高（game.js）
// 第6章の柱: 朝倉唯（最後の弟子）の入門と成長／育てた人々が支え・挑む構図／
// 医師チェックとドキュメンタリー的注目のイベント群／裏ルート本格展開（第5章フックの受け先）／
// 章末の引退選択（引退時は最終章へ進まない）
"use strict";

// ---------- 第6章への遷移 ----------
function startChapter6(){
ensureStateCompat();
S.chapter = 6;
S.chapter6Clear = false;
S.flags.retiredEnding = false;
S.absWeek = 1969; // 60歳・第1週
S.age = 60;
// 章区切りで通常の部位ダメージは回復するが、古傷は残る（第3〜5章と同じ流儀）
const newly = crystallizeOldWounds();
S.dmg = {arm:0, leg:0, core:0, head:0};
applyOldWoundFloor();
if (newly.length) S.flags.ch6IntroOldWound = newly.join("・");
saveGame(false);
startSceneById("ch6_intro");
}
function chapter6EndScreen(){
UI.screen = "end"; S.chapter6Clear = true; S.chapter = 6; hud();
const r = S.record;
const ow = oldWounds(); const owNames = {arm:"腕", leg:"脚", core:"体幹", head:"頭"};
const owList = Object.keys(ow).filter(p => ow[p] > 0).map(p => owNames[p]).join("・");
$("main").innerHTML = '<div class="endcard"><h2>第6章 晩年 ―完―（現役続行）</h2>' +
'<div class="stext">記録：試合 ' + r.matches + "戦 " + r.wins + "勝（最高" + (r.bestWinStreak || 0) + "連勝）／ 反則 " + r.fouls + "回 ／ 暗器 " + (r.anki || 0) + "回 ／ バイト " + r.works + "回 ／ セミナー " + r.seminars + "回 ／ 論争 " + r.debateWins + "勝 ／ 大会優勝 " + r.cups + "回 ／ 天下一武道会 優勝" + (r.tenkaTitles || 0) + "回・出場" + (r.tenkaIn || 0) + "回" + lifeRecordText() + (typeof uraRecordText === "function" ? uraRecordText() : "") + "</div>" +
'<div class="stext">名声 ' + fameTotal() + "（" + fameRank() + "）／ 清名" + S.sei + "・悪名" + S.aku + " ／ 道場生 " + S.students.length + "人 ／ " + (mainStyle()? mainStyle().name: "") + " Lv" + styleLv(S.mainStyle) + " ／ 純粋度 " + purity() + "%" + (S.partner? " ／ 想い人：" + CAST_BY_ID[S.partner].name: "") + (owList? " ／ 古傷：" + owList: "") + "</div>" +
'<div class="stext">最終章（70歳）。19歳の総合格闘チャンピオン、久世怜との最終戦が待っている。51年間の全てを懸けた、最後の挑戦が始まる。（第7章は次回アップデートで追加）</div>' +
'<button class="btn next" data-auto="to-title">タイトルへ戻る</button></div>';
saveGame(false);
$("main").querySelector("[data-auto='to-title']").addEventListener("click", renderTitle);
}
function chapter6RetireScreen(){
UI.screen = "end"; S.flags.retiredEnding = true; S.chapter = 6; hud();
const r = S.record;
const color = S.sei > S.aku + 5? "清名に彩られた": S.aku > S.sei + 5? "悪名と共に語られる": "清濁を併せ呑んだ";
$("main").innerHTML = '<div class="endcard"><h2>早期エンディング ― 引退（' + S.age + '歳）</h2>' +
'<div class="stext">' + color + '現役生活に、ここで幕を下ろした。記録：試合 ' + r.matches + "戦 " + r.wins + "勝 ／ 大会優勝 " + r.cups + "回 ／ 天下一武道会 優勝" + (r.tenkaTitles || 0) + "回・出場" + (r.tenkaIn || 0) + "回 ／ 反則 " + r.fouls + "回 ／ 暗器 " + (r.anki || 0) + "回 ／ バイト " + r.works + "回" + lifeRecordText() + (typeof uraRecordText === "function" ? uraRecordText() : "") + "。</div>" +
'<div class="stext">名声 ' + fameTotal() + "（" + fameRank() + "）／ 清名" + S.sei + "・悪名" + S.aku + " ／ 道場生 " + S.students.length + "人 ／ " + (mainStyle()? mainStyle().name: "") + " Lv" + styleLv(S.mainStyle) + " ／ 純粋度 " + purity() + "%" + (S.partner? " ／ 共に歩む人：" + CAST_BY_ID[S.partner].name: "") + "</div>" +
'<div class="stext">晩年の10年は、育てた人々に支えられ、挑まれながら戦った歳月だった。最後の弟子は巣立ち、門下はそれぞれの場所で戦い続けている。70歳の挑戦は選ばなかったが、それもまた一つの答えだ。' + (S.partner? CAST_BY_ID[S.partner].name + "と共に過ごす穏やかな日々と、時折顔を出す道場の笑い声。": "時折道場に顔を出し、次の世代の背中を押す日々。") + 'CLASHでは今も、時々あなたの名前が「晩年の達人」として語られている。</div>' +
famousScenesHtml() +
'<button class="btn next" data-auto="to-title">タイトルへ戻る</button></div>';
saveGame(false);
$("main").querySelector("[data-auto='to-title']").addEventListener("click", renderTitle);
}

// ---------- 年次スキップ精算（代表シーズン方式。第6章はケア費がさらに重く、後進育成費も増える） ----------
function __ch6Skip(){
const months = 7;
const ow = oldWounds();
const owCount = Object.keys(ow).filter(p => ow[p] > 0).length;
const tuitionIn = S.students.length * 10000 * months;
const gear = S.students.length * 2500 * months; // 生徒の用具代
const expedition = S.students.length * 4000 * months; // 弟子の遠征・育成費（第6章で増額）
const equip = 50000 * months; // 道場の設備投資・維持
const careCost = (60000 + owCount * 15000) * months; // 医療・ケア費（第6章。60代の体はケアなしでは回らない）
const onoCost = S.flags.onoPlan? 30000 * months: 0;
const bills = (120000 + 100000) * months + gear + expedition + equip + careCost + onoCost;
const net = tuitionIn - bills;
S.money += net;
const notes = [];
gainStyleExp(S.mainStyle, 10, notes);
for (const stu of S.students){ if (_rng() < 0.5) stu.skill = Math.min(10, stu.skill + 1);}
for (const id in S.affection){
if (S.partner === id) S.affection[id] = clamp(S.affection[id] + 2, 0, 100);
else if (S.affection[id] > 0) S.affection[id] = clamp(S.affection[id] - 3, 0, 100);
}
if (S.money < -30000 &&!S.flags.tamuraHelp){
S.flags.tamuraHelp = true; S.money += 50000;
notes.push("田村が立て替えてくれた +50,000円");
}
// 60代の体：重い部位ダメージは古傷として残り、通常のダメージは経過で回復する
const newly = crystallizeOldWounds();
S.dmg = {arm:0, leg:0, core:0, head:0};
applyOldWoundFloor();
if ((S.flags.dopeSuspect || 0) > 0) S.flags.dopeSuspect = Math.max(0, S.flags.dopeSuspect - 1);
S.absWeek += 29; // 残り28週を飛ばし、翌年の第1週に着地する
S.age = 19 + Math.floor((S.absWeek - 1) / 48);
saveGame(false);
const sum = [
{sp:"narr", t:"――季節は巡り、" + S.age + "歳の年が明けた。"},
{sp:"narr", t:"月謝収入 +" + tuitionIn.toLocaleString() + "円 ／ 家賃・道場賃料・生活費・用具代・遠征費・設備・ケア費 -" + bills.toLocaleString() + "円 ／ 差し引き " + (net >= 0? "+": "") + net.toLocaleString() + "円。晩年の道場は、育てた人々への投資と、自分の体への投資の両方が要る。それでも、回り続けている。"},
{sp:"narr", t:"稽古と指導の日々の中で、" + "{style}" + "の理解も静かに深まっていった。"},
{week:true},
];
if (newly.length) sum.splice(2, 0, {sp:"narr", t:"（" + newly.join("・") + "のダメージが、古傷として体に残った。60代の体は、正直だ）"});
for (const n of notes) sum.splice(2, 0, {sp:"narr", t:n});
startScene(sum);
}

// ---------- 第6章の固定ビート（absWeek） ----------
// 60歳=1969週開始。各年は前半20週を実プレイし、年次スキップ（開始+19週）で残り28週を精算する
const BEATS_CH6 = [
{week:1972, id:"ch6_asakura"}, {week:1975, id:"ch6_meet_a"}, {week:1978, id:"ch6_body1"}, {week:1981, id:"ch6_checkup6"}, {week:1988, id:"ch6_yearskip"},
{week:2017, id:"birthday"}, {week:2020, id:"ch6_meet_b"}, {week:2023, id:"ch6_war_d1"}, {week:2026, id:"ch6_doc_start"}, {week:2036, id:"ch6_yearskip"},
{week:2065, id:"birthday"}, {week:2068, id:"ch6_meet_c"}, {week:2071, id:"ch6_asakura_grow"}, {week:2074, id:"ch6_war_d2"}, {week:2084, id:"ch6_yearskip"},
{week:2113, id:"birthday"}, {week:2116, id:"ch6_meet_d"}, {week:2119, id:"ch6_body2"}, {week:2122, id:"ch6_masters"}, {week:2132, id:"ch6_yearskip"},
{week:2161, id:"birthday"}, {week:2164, id:"ch6_meet_e"}, {week:2167, id:"ch6_saotome_now"}, {week:2170, id:"ch6_doc_mid"}, {week:2180, id:"ch6_yearskip"},
{week:2209, id:"birthday"}, {week:2212, id:"ch6_meet_f"}, {week:2215, id:"ch6_kohinata_now"}, {week:2218, id:"ch6_war_d3"}, {week:2228, id:"ch6_yearskip"},
{week:2257, id:"birthday"}, {week:2260, id:"ch6_asakura_match"}, {week:2263, id:"ch6_body3"}, {week:2266, id:"ch6_checkup6b"}, {week:2276, id:"ch6_yearskip"},
{week:2305, id:"birthday"}, {week:2308, id:"ch6_doc_final"}, {week:2311, id:"ch6_war_d4"}, {week:2314, id:"ch6_tier_late6"}, {week:2324, id:"ch6_yearskip"},
{week:2353, id:"birthday"}, {week:2356, id:"ch6_asakura_challenge"}, {week:2359, id:"ch6_successors"}, {week:2362, id:"ch6_war_d5"}, {week:2372, id:"ch6_yearskip"},
{week:2401, id:"birthday"}, {week:2404, id:"ch6_final_intro"}, {week:2407, id:"ch6_final_check"}, {week:2410, id:"ch6_final_prep"}, {week:2413, id:"ch6_finale_1"},
];

const STORY_CH6 = {
// ===== 導入：晩年 =====
ch6_intro: {
title: "第6章 晩年 ― 60歳",
steps: [
{sp:"narr", t:"60歳になった。新しい大きな敵は、もう現れない。代わりに、育てた人々が自分の周りに集い、支え、そして挑んでくる。朝の稽古場で体を動かすと、回復の遅さは50代の比ではない。だが、相手の動きの『次の次』までが、静かに見える。"},
{sp:"me", t:"（晩年の戦いは、挑戦そのものが物語になる歳だ。……70歳のリングまで、あと10年）"},
{sp:"narr", t:"そんな折、道場の門を叩く若い影があった。流派に縛られない感覚を持つという、19歳の入門希望者。そして医師の定期チェックと、ドキュメンタリー取材の申し込み。晩年の幕が、静かに上がろうとしていた。"},
{week:true},
],
},
ch6_yearskip: {
title: "季節は巡る",
steps: [
{sp:"narr", t:"大きな節目のない週が続いた。稽古、指導、体のケア、若い世代の見守り、請求書。晩年の日々もまた、平らな時間の積み重ねでできている。"},
{ch6skip:true},
],
},

// ===== 60歳 =====
ch6_asakura: {
title: "最後の弟子 ― 朝倉唯",
steps: [
{sp:"narr", t:"入門希望の若者は、道場の真ん中で奇妙な構えを見せた。どの流派の型でもない。だが、その動きには、迷いがなかった。"},
{img:"asakura"},
{fx:{meet:["asakura"]}},
{sp:"asakura", t:"朝倉唯、19歳。ジークンドーを独学と映像で掴んできました。……先生の戦い方、型がないのに型がある。あれを、直接見て学びたいんです"},
{sp:"me", t:"（常識外れを面白がる目だ。……この子が、私の最後の弟子になるのかもしれない）"},
{choice:[
{label:"門下に迎える", fx:{addStudent:{id:"asakura", name:"朝倉 唯", style:"ジークンドー", trust:60, skill:2, note:"流派に縛られない感覚の持ち主。最後の弟子"}, affection:{asakura:6}, sei:1}, say:[
{sp:"narr", t:"唯は深く頭を下げた。最後の弟子の入門は、道場に新しい風を入れた。"},
]},
{label:"まずは体験入門から", fx:{affection:{asakura:3}}, say:[
{sp:"narr", t:"唯は「ふーん、慎重ですね」と笑った。その笑顔に、悪意はなかった。"},
]},
]},
{week:true},
],
},
ch6_meet_a: {
title: "演武と表現の人たち",
steps: [
{sp:"narr", t:"国際演武交流会の会場で、表現者としての武術家たちと本格的に対面した。"},
{img:"huiling"},
{fx:{meet:["huiling","shirase","natsume"]}},
{sp:"huiling", t:"沈静玲です。太極拳で世界を取って、今はフィットネスとして広めています。……60歳の現役の先生と、円の理を語り合いたかったんです"},
{img:"shirase"},
{sp:"shirase", t:"清水望美。形の人間です。……先生の『静かな強さ』、形の側からずっと見ていました"},
{img:"natsume"},
{sp:"natsume", t:"永野茱莉亜です！ 看護師と女優と、たまにリング。……先生の物語、ドラマにしたら絶対に面白いんですよ"},
{fx:{attention:2, affection:{huiling:3, shirase:3, natsume:3}}},
{week:true},
],
},
ch6_body1: {
title: "60代の体（1）",
steps: [
{sp:"narr", t:"朝の稽古。関節の悲鳴は、もはや日常の挨拶だった。若い頃なら力で押し切った場面を、今は距離と読みでいなす。"},
{sp:"me", t:"（体力は最低水準だ。だが、読みと指導力は達人域に入った。……戦い方そのものを、変えていく歳だ）"},
{fx:{stat:{read:0.3}, expMain:6}},
{week:true},
],
},
ch6_checkup6: {
title: "医師のチェック",
steps: [
{sp:"narr", t:"かかりつけの医師による、定期の総合チェック。60歳の現役選手の体は、医師にとっても前例のない教材らしかった。"},
{sp:"shiraishi", t:"数値だけ見れば『要安静』の山です。……でも、あなたの体は数値の外側で均衡を取っている。無理の線引きだけは、私と約束してください"},
{sp:"aoki", t:"医者が止めるか止めないかの瀬戸際で戦う60代。……傍から見れば狂気だが、狂気を管理できる人間は少ない。管理できているうちは、続ける資格がある"},
{fx:{attention:2, stat:{read:0.2}}},
{week:true},
],
},

// ===== 61歳 =====
ch6_meet_b: {
title: "リングの実戦派たち",
steps: [
{sp:"narr", t:"格闘技メディアの特集取材で、リングの実戦派たちと顔を合わせた。"},
{img:"mino"},
{fx:{meet:["mino","igari","seira"]}},
{sp:"mino", t:"宇佐麗華。形の人間です。……言葉は少ないですが、先生の演武は、全部見ています"},
{img:"igari"},
{sp:"igari", t:"猪狩美咲！ 止まらない突撃が売りです。……60歳で現役とか、突撃する側の私でも引くレベルですよ、いい意味で！"},
{img:"seira"},
{sp:"seira", t:"伊澤月華です。ママになっても、女王の椅子は譲っていません。……先生の『長く戦う』姿勢、後輩みんなの希望なんです"},
{fx:{attention:3, affection:{mino:3, igari:3, seira:3}}},
{week:true},
],
},
ch6_war_d1: {
title: "弟子世代の交流戦",
steps: [
{sp:"narr", t:"門下の交流戦。61歳の自分は表に出ず、セコンドとして弟子の試合を采配する立場になっていた。"},
{battle:"disciples6", win:[
{sp:"narr", t:"弟子の勝利に、会場が沸いた。育てた人々が勝つ姿は、自分の勝利とは違う種類の重さがあった。"},
{fx:{sei:2, attention:2, studentTrust:4}},
], lose:[
{sp:"narr", t:"弟子は敗れた。だが、セコンドの声に応え続けた戦いぶりは、次の世代への確かな種になった。"},
{fx:{attention:1, studentTrust:2}},
]},
{week:true},
],
},
ch6_doc_start: {
title: "ドキュメンタリーの密着",
steps: [
{sp:"narr", t:"映像制作会社から、長期ドキュメンタリーの密着取材の申し込みが届いた。『60代の現役格闘家』という題材は、世間にとっても前例がなかった。"},
{sp:"aoki", t:"密着される側になると、戦いの意味が変わる。勝敗の記録ではなく、生き方の記録として残る。……まあ、本人は戦うだけなんだろうが"},
{choice:[
{label:"密着を受け入れる", fx:{attention:3, flags:{docFollow:true}}, say:[
{sp:"narr", t:"カメラが道場の日常に入った。晩年の戦いは、記録され、物語られ始めた。"},
]},
{label:"丁重に断る", fx:{sei:1}, say:[
{sp:"narr", t:"断った。だが、申し込みがあったこと自体が、CLASHの小さな話題になった。"},
]},
]},
{week:true},
],
},

// ===== 62歳 =====
ch6_meet_c: {
title: "柔道と護身の実務家たち",
steps: [
{sp:"narr", t:"護身と柔道の合同セミナーで、実務の最前線に立つ女性たちと対面した。"},
{img:"kanazawa"},
{fx:{meet:["kanazawa","tomoe","erica"]}},
{sp:"kanazawa", t:"渡辺花菜です。柔道から総合格闘技へ、遅咲きの転向組。……先生の『長く続ける』は、私の道標なんです"},
{img:"tomoe"},
{sp:"tomoe", t:"角田秋乃です！ 巴投げ一筋の職人やってます。……先生、投げの『入る前』の話、今度じっくり聞かせてください！"},
{img:"erica"},
{sp:"erica", t:"芝田リエール。美容事業と護身術講師、二つの顔があります。……先生の道場経営の話、経営者として伺いたいんです"},
{fx:{attention:2, affection:{kanazawa:3, tomoe:3, erica:3}}},
{week:true},
],
},
ch6_asakura_grow: {
title: "唯の成長",
steps: [
{sp:"narr", t:"入門から2年。朝倉唯の動きは、ジークンドーの枠を越えて、自分の戦い方を吸収し始めていた。"},
{img:"asakura"},
{sp:"asakura", t:"先生の読み、私なりに真似してみたんです。……型がないのに型がある、の意味、少しだけ分かった気がします"},
{battle:"asakura_spar", win:[
{sp:"narr", t:"組み手の後、唯は悔しそうに、けれど嬉しそうに笑った。弟子の成長は、師の時間を静かに押し上げていく。"},
{fx:{studentTrust:4, affection:{asakura:5}, stat:{teach:0.3}}},
], lose:[
{sp:"narr", t:"唯の踏み込みに、一瞬遅れた。……世代交代の足音は、もう背中のすぐ後ろまで来ている。"},
{fx:{studentTrust:3, affection:{asakura:4}, stat:{read:0.2}}},
]},
{week:true},
],
},
ch6_war_d2: {
title: "若手の星の挑戦",
steps: [
{sp:"narr", t:"若手の星と呼ばれる実力者が、62歳の現役への挑戦を表明した。CLASHは『世代交代か、伝説の継続か』で沸いた。"},
{sp:"aoki", t:"若い側は『勝って当然、負ければ経験』。老いた側は『負ければ引退論、勝てば伝説』。……条件の非対称さこそ、この試合の本当の見どころだ"},
{battle:"young_star6", win:[
{sp:"narr", t:"読みと距離の総合戦で、若い星を退けた。会場の拍手は、勝者への称賛というより、時間への敬意に近かった。"},
{fx:{sei:4, attention:4, money:600000, record:{finWins:1}}},
], lose:[
{sp:"narr", t:"若い星に敗れた。だが、62歳の挑戦そのものが、若い世代の胸に深く残った。"},
{fx:{sei:2, attention:4, money:200000}},
]},
{week:true},
],
},

// ===== 63歳 =====
ch6_meet_d: {
title: "殺陣と伝統の担い手たち",
steps: [
{sp:"narr", t:"伝統文化と映像の合同イベントで、古い型を受け継ぐ女性たちと対面した。"},
{img:"saki"},
{fx:{meet:["saki","sanada","emma"]}},
{sp:"saki", t:"川野亜紀。殺陣と護身術を教えております。……先生の『納める』動き、殺陣の側から見ても見事なものです"},
{img:"sanada"},
{sp:"sanada", t:"松田真奈です。一人で撮って、一人で編集して、一人で戦う映像を作ってます。……先生の試合、撮らせてください"},
{img:"emma"},
{sp:"emma", t:"ジェシカ・ガリティです。弓道と流鏑馬を、世界に伝える仕事をしています。……『静』の武道と『動』の武道、根は同じだと感じます"},
{fx:{attention:2, affection:{saki:3, sanada:3, emma:3}}},
{week:true},
],
},
ch6_body2: {
title: "60代の体（2）",
steps: [
{sp:"narr", t:"古傷の痛みが、天気を読むようになった。若い弟子たちは冗談めかして『先生は気象予報士』と笑う。"},
{sp:"me", t:"（衰えは隠せない。だが、衰えを織り込んだ戦い方は、若さでは手に入らない。……これが晩年の技術だ）"},
{fx:{stat:{read:0.3}, expMain:6}},
{week:true},
],
},
ch6_masters: {
title: "老師たちとの対談",
steps: [
{sp:"narr", t:"滅多に表に出ない老師たちが集う、小さな対談の席に招かれた。60代の現役は、その席でも最年少だった。"},
{img:"shiroma"},
{sp:"shiroma", t:"……戦い続ける理由は、人それぞれじゃ。わしらは見届ける側だが、あんたはまだ『中』の人間じゃな"},
{battle:"masters_spar", win:[
{sp:"narr", t:"老師との静かな手合わせは、勝敗を超えた稽古だった。手の内の一端に触れ、背筋が伸びた。"},
{fx:{expMain:10, stat:{read:0.4}, sei:2}},
], lose:[
{sp:"narr", t:"老師の動きは、最後まで読み切れなかった。……晩年にも、まだ上がいる。それが救いだった。"},
{fx:{expMain:8, stat:{read:0.3}}},
]},
{week:true},
],
},

// ===== 64歳 =====
ch6_meet_e: {
title: "護身と福祉の現場の人たち",
steps: [
{sp:"narr", t:"地域の護身・防犯ネットワークの会合で、現場を支える女性たちと対面した。"},
{img:"fukumori"},
{fx:{meet:["fukumori","hashikawa","kyogoku","shida"]}},
{sp:"fukumori", t:"幸田唯です。声と境界線を教える護身をしています。……先生の道場の空気、学ばせてください"},
{img:"hashikawa"},
{sp:"hashikawa", t:"橋本光代です。護身と福祉をつなぐ仕事をしています。……守る力は、支える力でもあるんです"},
{img:"kyogoku"},
{sp:"kyogoku", t:"京師麗華。犯罪予知の分析をしています。……先生の『読み』は、私の分析と通じるものがあります"},
{img:"shida"},
{sp:"shida", t:"志村智香です。ご近所サークルで『倒さず守る』護身を広めています。……先生の話、サークルで使わせてくださいね"},
{fx:{attention:2, affection:{fukumori:3, hashikawa:3, kyogoku:3, shida:3}}},
{week:true},
],
},
ch6_saotome_now: {
title: "早乙女楓、挑む",
steps: [
{sp:"narr", t:"育ち、独立した弟子世代の軸、早乙女楓が、正式に師への挑戦を表明した。世代交代の本命が、ついにリングに上がる。"},
{img:"saotome"},
{sp:"saotome", t:"先生。私を育ててくれた強さを、今度は超えに来ました。……手加減は、なしでお願いします"},
{sp:"aoki", t:"育てた弟子に挑まれるのは、師の勲章だ。勝てば伝説、負ければ継承。……どちらに転んでも、物語は完成する"},
{battle:"saotome_test6", win:[
{sp:"narr", t:"弟子の全てを受け止め、最後は読みの深さで退けた。楓は泣き笑いで頭を下げた。"},
{fx:{sei:4, attention:4, studentTrust:5, affection:{saotome:5}}},
], lose:[
{sp:"narr", t:"楓に敗れた。世代交代の瞬間を、会場全員が目撃した。……敗北の中に、師としての完成があった。"},
{fx:{sei:3, attention:5, studentTrust:5, affection:{saotome:5}, flags:{saotomeSurpassed:true}}},
]},
{week:true},
],
},
ch6_doc_mid: {
title: "ドキュメンタリー、中盤の記録",
steps: [
{sp:"narr", t:"密着取材は続いていた。カメラは、勝敗よりも『続ける理由』を追い始めていた。"},
{sp:"kirishima", t:"この企画は、格闘技の記録であると同時に、歳を取ることの記録なんです。……視聴者は、強さより『続ける意味』を見に来ています"},
{fx:{attention:3}},
{week:true},
],
},

// ===== 65歳 =====
ch6_meet_f: {
title: "リングと教室の新しい顔たち",
steps: [
{sp:"narr", t:"興行と護身教育の合同企画で、新しい世代の担い手たちと対面した。"},
{img:"fujikawa"},
{fx:{meet:["fujikawa","azumi","berk","eva"]}},
{sp:"fujikawa", t:"藤本司沙です。プロレスのリングから来ました。……本当に強いってどういうことか、先生に教わりに来たんです"},
{img:"azumi"},
{sp:"azumi", t:"阿知波絹乃です。護身マナーのワークショップをしています。……インドア派の私でも、先生の話は前のめりで聞いちゃいます"},
{img:"berk"},
{sp:"berk", t:"ブルク・アイドゥンです。詠春拳を、日本とトルコの両方で教えています。……先生の至近の間合い、勉強させてください"},
{img:"eva"},
{sp:"eva", t:"イヴ・タワーです。柔術の女性護身プログラムを担当しています。……長く戦う人の体の使い方、プログラムに取り入れたいんです"},
{fx:{attention:2, affection:{fujikawa:3, azumi:3, berk:3, eva:3}}},
{week:true},
],
},
ch6_kohinata_now: {
title: "小日向葵、支える側へ",
steps: [
{sp:"narr", t:"第5章で入門した小日向葵は、護身講座の講師として独立し、今度は支える側として道場に戻ってきた。"},
{img:"kohinata"},
{sp:"kohinata", t:"先生。私、今度は支える側です。……先生が70歳のリングに立つなら、セコンドの一番近くは、私にやらせてください"},
{battle:"kohinata_test6", win:[
{sp:"narr", t:"育ち切った葵との組み手は、師弟の時間の結晶だった。"},
{fx:{studentTrust:5, affection:{kohinata:5}, sei:2}},
], lose:[
{sp:"narr", t:"葵の成長に、静かに敗れた。……支える側と挑む側は、同じ世代の両面だった。"},
{fx:{studentTrust:4, affection:{kohinata:5}, attention:2}},
]},
{week:true},
],
},
ch6_war_d3: {
title: "65歳の本戦",
steps: [
{sp:"narr", t:"65歳の本戦。周囲の反対は根強かったが、医師の条件付き許可と、門下の支えが、リングへの道を開いた。"},
{battle:"cup65_b", win:[
{sp:"narr", t:"65歳の勝利。記録はまた一つ、前人未到の領域に進んだ。"},
{fx:{sei:5, attention:5, money:800000, record:{cups:1, finWins:1}}},
], lose:[
{sp:"narr", t:"敗れた。だが、65歳の挑戦そのものが、多くの人の引退観を書き換えた。"},
{fx:{sei:3, attention:4, money:250000}},
]},
{week:true},
],
},

// ===== 66歳 =====
ch6_asakura_match: {
title: "唯の公式戦、セコンド",
steps: [
{sp:"narr", t:"朝倉唯の公式戦。セコンドについた66歳の師の姿は、弟子の戦いを何倍にも物語った。"},
{img:"asakura"},
{sp:"asakura", t:"先生、行ってきます。……私の戦い方、先生の読みと混ざって、もう私だけのものじゃなくなってます"},
{battle:"disciples6", win:[
{sp:"narr", t:"唯は勝利した。セコンドの采配と弟子の感覚が、静かに噛み合った試合だった。"},
{fx:{sei:3, attention:3, studentTrust:5, affection:{asakura:5}}},
], lose:[
{sp:"narr", t:"唯は敗れたが、その戦いぶりは次の世代の扉を開いた。師弟は静かに頷き合った。"},
{fx:{attention:2, studentTrust:4, affection:{asakura:4}}},
]},
{week:true},
],
},
ch6_body3: {
title: "60代の体（3）",
steps: [
{sp:"narr", t:"回復はさらに遅くなった。試合の翌週は、体が鉛のように重い。それでも、読みの精度だけは、まだ上がり続けている。"},
{sp:"me", t:"（70歳の挑戦は、体の勝負ではない。読みと、距離と、積み重ねた全ての総合で戦う。……その設計が、ようやく見えてきた）"},
{fx:{stat:{read:0.3}, expMain:6}},
{week:true},
],
},
ch6_checkup6b: {
title: "医師の条件",
steps: [
{sp:"narr", t:"66歳の総合チェック。医師は、現役続行に明確な条件を付けた。"},
{sp:"shiraishi", t:"条件は三つ。連戦をしない。異変があれば即降りる。そして――70歳の最終戦を、本当に自分の意思で選ぶこと。……医学の側からは、以上です"},
{sp:"aoki", t:"条件付きの許可は、引退勧告より重い。条件を守れるかどうかが、そのまま『管理できる狂気』かどうかの証明になる"},
{fx:{attention:2, flags:{doctorTerms6:true}}},
{week:true},
],
},

// ===== 67歳 =====
ch6_doc_final: {
title: "ドキュメンタリー完成",
steps: [
{sp:"narr", t:"長期密着のドキュメンタリーが完成し、小さな試写の席が設けられた。画面の中の60代の自分は、戦う人であると同時に、見送り、育てる人だった。"},
{sp:"kirishima", t:"公開の反響は、格闘技ファンの外側にまで届いています。……『歳を取ること』への見方が変わった、という声が一番多いんです"},
{fx:{attention:4, sei:2}},
{week:true},
],
},
ch6_war_d4: {
title: "門下の交流戦（67歳）",
steps: [
{sp:"narr", t:"門下の交流戦は、今や門下同士の祭りになっていた。67歳の自分は、采配と見守りの中心にいた。"},
{battle:"disciples6", win:[
{sp:"narr", t:"門下の勝利に、道場全体が沸いた。育てた人々の時代が、静かに始まっている。"},
{fx:{sei:2, attention:2, studentTrust:4}},
], lose:[
{sp:"narr", t:"門下は敗れたが、世代の厚みは確かに増していた。"},
{fx:{attention:1, studentTrust:2}},
]},
{week:true},
],
},
ch6_tier_late6: {
title: "最強論争 ― 70歳の挑戦者",
steps: [
{sp:"narr", t:"CLASHの最強論争に、新しい呼び名が定着し始めていた。『70歳の挑戦者』。挑戦そのものが、論争の中心になっていた。"},
{sp:"aoki", t:"強さの論争は、いつも若さの側の物差しで測られる。70歳の挑戦は、その物差し自体を疑わせる。……だから面白いし、だから厄介がられる"},
{sp:"mira", t:"最新のTier表では、先生は『例外』枠です。……測れないものは、表の外に置くしかないんです"},
{fx:{attention:4}},
{week:true},
],
},

// ===== 68歳 =====
ch6_asakura_challenge: {
title: "朝倉唯、師に挑む",
steps: [
{sp:"narr", t:"最後の弟子、朝倉唯が、正式に師への挑戦を表明した。流派に縛られない感覚は、育てた師の読みと正面からぶつかる。"},
{img:"asakura"},
{sp:"asakura", t:"先生。私の全部、先生から学んだものと、私だけのものの混ざり物です。……それが師を超えるか、試させてください"},
{battle:"asakura_test6", win:[
{sp:"narr", t:"唯の感覚を受け止め、最後は経験の厚みで退けた。唯は笑って頭を下げた。「まだ届かない。でも、方向は合ってますよね」"},
{fx:{sei:3, attention:4, studentTrust:5, affection:{asakura:6}}},
], lose:[
{sp:"narr", t:"唯に敗れた。最後の弟子の感覚は、師の読みの外側に届いていた。……世代交代の完成形が、そこにあった。"},
{fx:{sei:3, attention:5, studentTrust:5, affection:{asakura:6}, flags:{asakuraSurpassed:true}}},
]},
{week:true},
],
},
ch6_successors: {
title: "門下の集い",
steps: [
{sp:"narr", t:"歴代の門下が、道場に集った。第1章の頃の生徒、その子供世代、独立した弟子たち。道場の歴史が、一つの部屋に重なった。"},
{sp:"kohinata", t:"先生の道場は、もう一人の場所じゃないんです。……私たち全員の、始まりの場所なんです"},
{fx:{sei:3, attention:2, studentTrust:4}},
{week:true},
],
},
ch6_war_d5: {
title: "68歳の本戦",
steps: [
{sp:"narr", t:"68歳の本戦。医師の条件を守り、連戦を避けて選んだ一戦だった。"},
{battle:"cup65_b", win:[
{sp:"narr", t:"68歳の勝利。70歳の最終戦への助走は、静かに整っていく。"},
{fx:{sei:4, attention:4, money:700000, record:{finWins:1}}},
], lose:[
{sp:"narr", t:"敗れた。だが、挑戦の連なりそのものが、伝説の輪郭を作っていた。"},
{fx:{sei:2, attention:4, money:200000}},
]},
{week:true},
],
},

// ===== 69歳：フィナーレ =====
ch6_final_intro: {
title: "69歳 ― 最後の助走",
steps: [
{sp:"narr", t:"69歳。晩年と呼ばれた10年の、最後の年が始まった。来年、70歳。19歳の総合格闘チャンピオンとの最終戦が、現実の予定として近づいている。"},
{sp:"me", t:"（ここで引退するのも、一つの答えだ。だが――あと1年だけ、見てみたい景色がある）"},
{week:true},
],
},
ch6_final_check: {
title: "最終チェック",
steps: [
{sp:"narr", t:"最終戦に向けた、医師の総合チェック。条件は全て守られてきた。医師は静かに言った。"},
{sp:"shiraishi", t:"医学の側から言えることは、もう全部言いました。……あとは、あなたの人生の側の判断です"},
{fx:{attention:2}},
{week:true},
],
},
ch6_final_prep: {
title: "フィナーレへの準備",
steps: [
{sp:"narr", t:"晩年のフィナーレは、2つの戦いで締めくくる。若手王者との前哨戦、そして育てた弟子世代との世代決着。門下全員が、その準備に集まった。"},
{sp:"asakura", t:"先生。セコンドは私と葵さんで。……最後の助走、私たちが支えます"},
{fx:{studentTrust:3}},
{week:true},
],
},
ch6_finale_1: {
title: "晩年フィナーレ（1）― 若手王者",
steps: [
{sp:"narr", t:"フィナーレ第1戦。相手は若手の王者。70歳の最終戦を見据えた、前哨戦だった。"},
{battle:"young_champ6", win:[
{sp:"narr", t:"若手王者を退けた。69歳の勝利は、最終戦への最高の助走になった。"},
{fx:{sei:5, attention:5, money:1000000, record:{finWins:1}}},
{jump:"ch6_finale_2"},
], lose:[
{sp:"narr", t:"若手王者に敗れた。だが、最終戦への資格を疑う声は、どこからも上がらなかった。"},
{fx:{sei:3, attention:4, money:300000}},
{jump:"ch6_finale_2"},
]},
],
},
ch6_finale_2: {
title: "晩年フィナーレ（2）― 世代決着",
steps: [
{sp:"narr", t:"フィナーレ第2戦。相手は、育ち切った弟子世代の代表としてリングに上がる早乙女楓。師弟の時間の、全ての結晶がぶつかる。"},
{img:"saotome"},
{sp:"saotome", t:"先生。これが、私の全部です。……受け止めてください"},
{sp:"aoki", t:"師が弟子に挑まれ、弟子が師を超えようとする。勝敗の先にある継承の形を、今日ここで全員が見ることになる"},
{battle:"saotome_final6", win:[
{sp:"narr", t:"弟子の全部を受け止め、最後は読みの深さで退けた。楓は笑って泣いた。世代決着は、師の意地と弟子の成長の両方を刻んだ。"},
{fx:{sei:6, attention:5, money:1000000, flags:{legendReady6:true}, record:{cups:1, finWins:1}}},
{jump:"ch6_finale_end"},
], lose:[
{sp:"narr", t:"楓に敗れた。世代交代は完成した。だが、その完成を作ったのは、他ならぬ師自身だった。"},
{fx:{sei:5, attention:5, money:300000, flags:{legendReady6:true, saotomeSurpassed:true}}},
{jump:"ch6_finale_end"},
]},
],
},
ch6_finale_end: {
title: "第6章 完 ― 引退か、最終戦か",
steps: [
{sp:"narr", t:"フィナーレは終わった。69歳。晩年と呼ばれた十年が、幕を下ろそうとしている。育てた人々は巣立ち、挑み、支える側に回った。最後の弟子は、セコンドとして最終戦に立つ資格を得た。"},
{sp:"narr", t:"道場に戻ると、門下が待っていた。朝倉唯が言った。「先生は、70歳のリングに立つんですよね？」"},
{sp:"me", t:"（体は正直に衰えた。だが、読みと深みは、まだ伸びている。……ここで引退するのも、一つの答えだ。最終戦に立つのは、もう一つの答えだ）"},
{choice:[
{label:"最終戦に立つ（第7章・最終章へ）", say:[
{sp:"narr", t:"「立つよ」。そう答えると、門下の顔が明るくなった。70歳の挑戦が、静かに始まろうとしている。"},
{endChapter6:true},
]},
{label:"ここで引退する（早期エンディング）", say:[
{sp:"narr", t:"「……ここまでだ」。静かに告げると、道場はしばらく沈黙し、やがて大きな拍手に包まれた。晩年の男の引き際を、誰もが目に焼き付けた。"},
{endChapter6retire:true},
]},
]},
],
},
};

// ===== 裏ルート第6章の本格展開（第5章フック uraTopJoined／uraTopDeclined の受け先） =====
// game.js の pickCh6Event が、フラグと裏ルート継続状態に応じて最優先で発火させる。
const CH6_URA_JOINED_EVENT = {id:"ch6_ura_reign", category:"ura", chapters:[6], steps:[
  {sp:"narr", t:"裏の幹部候補の席に座ってから、景色が変わった。抗争の調停、若手の面倒、組織の代替わりの噂。60代の幹部は、表の師範とは別の顔で生きることになった。"},
  {sp:"aoki", t:"表の頂点と裏の頂点に同時に手が届く人間は、どちらの世界でも『例外』として扱われる。……例外は、便利な間だけ例外でいられる"},
  {choice:[
    {label:"裏の頂点の席まで上り詰める", fx:{aku:4, attention:2}, say:[
      {sp:"narr", t:"頂点の席に座った。裏の世界での階梯は、表の名声とは別の重さで体に残った。"},
      {fx:{flags:{uraKing6:true}}},
    ]},
    {label:"幹部の席で止め、距離を保つ", fx:{aku:1, sei:1}, say:[
      {sp:"narr", t:"頂点には手を伸ばさなかった。裏との距離を保つことが、表の道場を守る条件だった。"},
      {fx:{flags:{uraCadre6:true}}},
    ]},
  ]},
]};
const CH6_URA_DECLINED_EVENT = {id:"ch6_ura_again", category:"ura", chapters:[6], steps:[
  {sp:"narr", t:"幹部候補の誘いを断ってからも、裏の世界は静かにはならなかった。代替わりの騒動が、表の道場の周辺にまで影を落とし始めた。"},
  {choice:[
    {label:"今度は誘いを受け、裏の騒動を治める", fx:{aku:3, attention:2}, say:[
      {sp:"narr", t:"騒動を治めるため、裏の席に座った。晩年の二つの顔が、ここから始まった。"},
      {fx:{flags:{uraTopJoinedLate:true}}},
    ]},
    {label:"裏とは完全に縁を切り、表に専念する", fx:{sei:3}, say:[
      {sp:"narr", t:"縁を切った。裏の騒動は他者の手で収まり、自分の晩年は表の戦いに清く残った。"},
      {fx:{flags:{uraSevered6:true}}},
    ]},
  ]},
]};
const CH6_URA_SHADOW_EVENT = {id:"ch6_ura_shadow", category:"ura", chapters:[6], steps:[
  {sp:"narr", t:"裏の頂点に近づくほど、警察の『熱』と周囲の視線は鋭くなった。若い幹部候補が、自分の席を狙う噂も流れた。"},
  {sp:"aoki", t:"裏の頂点は、表の伝説とは逆の形で人を孤独にする。……どちらの頂に立つかは、晩年の最後の選択になる"},
  {choice:[
    {label:"若手に席を譲り、裏から静かに退く", fx:{sei:2}, say:[
      {sp:"narr", t:"席を譲った。裏の世界からの引き際は、表の引退よりも静かで、重かった。"},
      {fx:{flags:{uraRetired6:true}}},
    ]},
    {label:"頂点の席を守り切る", fx:{aku:3, attention:2}, say:[
      {sp:"narr", t:"席を守った。裏の頂点のまま、70歳の最終戦を迎えることになった。"},
      {fx:{flags:{uraKingStay6:true}}},
    ]},
  ]},
]};

// ===== バトル定義（第6章） =====
Object.assign(BATTLES, {
asakura_spar: {title:"組み手 vs 朝倉唯", enemyName:"朝倉 唯", enemyStyleName:"ジークンドー", img:"asakura", hp:90, power:9, mode:"spar", foul:false,
comments:["実況「最後の弟子との組み手です」","「型のない型と、読みの競い合い」","道場の全員が見守っている"]},
disciples6: {title:"弟子の試合（セコンド采配）", enemyName:"アマ大会の対戦相手", enemyStyleName:"他流派", img:"asakura", hp:70, power:7, mode:"spar", foul:false,
comments:["実況「弟子世代の火花です」","セコンドの声がリングに響く","「弟子の戦いは、師の戦いでもある」"]},
young_star6: {title:"本戦 vs 若手の星", enemyName:"若手の星", enemyStyleName:"総合格闘技", img:null, hp:170, power:15, mode:"match", foul:true,
comments:["実況「62歳の挑戦です！」","「世代交代か、伝説の継続か」","若い世代が固唾を飲んで見ている"]},
saotome_test6: {title:"世代決着の組み手 vs 早乙女楓", enemyName:"早乙女 楓", enemyStyleName:"弟子世代", img:"saotome", hp:165, power:15, mode:"spar", foul:false,
comments:["実況「育てた弟子が、師に挑みます！」","「世代交代の瞬間か」","道場の全員が見守っている"]},
kohinata_test6: {title:"組み手 vs 小日向葵", enemyName:"小日向 葵", enemyStyleName:"クラヴマガ", img:"kohinata", hp:130, power:12, mode:"spar", foul:false,
comments:["実況「護身志望から育ち切った弟子との組み手です」","「支える側と戦う側の両面」","静かな熱気の道場"]},
asakura_test6: {title:"最後の弟子の挑戦 vs 朝倉唯", enemyName:"朝倉 唯", enemyStyleName:"ジークンドー", img:"asakura", hp:120, power:12, mode:"spar", foul:false,
comments:["実況「最後の弟子が、師に挑みます！」","「感覚と読みの正面衝突」","門下全員が見守っている"]},
masters_spar: {title:"老師との手合わせ", enemyName:"海城 麗乃", enemyStyleName:"沖縄拳法空手", img:"shiroma", hp:140, power:10, mode:"spar", foul:false,
comments:["実況「滅多に見られない老師の手合わせです」","「静かな圧が、場を支配する」","60代の現役でも、最年少の席だった"]},
cup65_b: {title:"晩年の本戦 vs 若手の実力者", enemyName:"若手の実力者", enemyStyleName:"総合格闘技", img:null, hp:165, power:14, mode:"match", foul:true,
comments:["実況「60代の挑戦です！」","「読みと経験でどこまで行けるか」","会場の熱気が高まる"]},
young_champ6: {title:"晩年フィナーレ前哨戦 vs 若手王者", enemyName:"若手王者", enemyStyleName:"総合格闘技", img:null, hp:175, power:15, mode:"match", foul:true,
comments:["実況「69歳の前哨戦です！」","「最終戦への資格を、自ら証明する戦い」","観客総立ちの入場だった"]},
saotome_final6: {title:"晩年フィナーレ vs 早乙女楓", enemyName:"早乙女 楓", enemyStyleName:"弟子世代", img:"saotome", hp:180, power:16, mode:"match", foul:true,
comments:["実況「師弟の世代決着です！」","両道場の全生徒が見守る","「継承の形が、決まる日」"]},
});

// ===== 第6章の週替わりイベント（共通プール） =====
const CH6_WEEK_EVENTS = [
  {id:"ch6_ev_street_legend", category:"street", weight:2, chapters:[6], steps:[
    {sp:"narr", t:"夜の帰り道、若い選手が絡まれている場面に出くわした。間に入ると、相手は自分の顔を見て静かに引いていった。"},
    {choice:[
      {label:"若い選手に声をかけ、連絡先を渡す", fx:{sei:2, attention:1}, say:[{sp:"narr", t:"「晩年の達人」に守られた夜は、地域の語り草になった。"}]},
      {label:"静かにその場を収めて立ち去る", fx:{sei:1}, say:[{sp:"narr", t:"名乗らずに去った。だが、見ていた人々の目が、道場の評判を運んでくれる。"}]},
    ]},
  ]},
  {id:"ch6_ev_dojo_grandkid2", category:"dojo", weight:2, chapters:[6], minStudents:2, steps:[
    {sp:"narr", t:"第1章の頃からの古い門下が、孫の世代を連れて道場に来た。三世代にわたる縁が、また一回りした。"},
    {choice:[
      {label:"孫世代の体験入門を受け入れる", fx:{sei:2, studentTrust:3}, say:[{sp:"narr", t:"道場の歴史は、人の一生より長く続いていく。"}]},
      {label:"昔話をして、静かに見送る", fx:{sei:1}, say:[{sp:"narr", t:"帰り際の挨拶に、40年分の時間が詰まっていた。"}]},
    ]},
  ]},
  {id:"ch6_ev_sns_elder", category:"sns", weight:2, chapters:[6], steps:[
    {sp:"narr", t:"CLASHで『60代の現役は、人類の実験場』という投稿が話題になった。褒め言葉のようで、心配のようでもある言葉だった。"},
    {sp:"aoki", t:"実験場という言い方は悪くない。本人が実験の設計者であり被験者なのが、この件の面白さだ"},
    {choice:[
      {label:"「実験は順調です」と返信する", fx:{attention:2, sei:1}, say:[{sp:"narr", t:"軽妙な返しが好評を博した。"}]},
      {label:"静観する", fx:{sei:1}, say:[{sp:"narr", t:"話題はやがて、挑戦そのものへの敬意に変わっていった。"}]},
    ]},
  ]},
  {id:"ch6_ev_media_book6", category:"media", weight:2, chapters:[6], minFameRank:2, steps:[
    {sp:"narr", t:"出版社から、晩年の戦いをまとめた書籍化の打診が届いた。"},
    {choice:[
      {label:"企画を受け、取材に応じる", fx:{attention:3, money:200000}, say:[{sp:"narr", t:"本の企画が動き出した。戦いの記録が、文字の形で残り始める。"}]},
      {label:"今は戦いに集中したいと断る", fx:{sei:1}, say:[{sp:"narr", t:"断った。記録は、戦いの後でいい。"}]},
    ]},
  ]},
  {id:"ch6_ev_baito_teacher6", category:"baito", weight:2, chapters:[6], steps:[
    {sp:"narr", t:"若い頃に世話になったバイト先の関係者から、節目の挨拶が届いた。晩年の近況を伝える、小さな同窓の時間だった。"},
    {choice:[
      {label:"近況を丁寧に返信する", fx:{sei:2}, say:[{sp:"narr", t:"細く長い縁が、晩年の日常を静かに温めた。"}]},
      {label:"道場に招待する", fx:{attention:1, studentTrust:2}, say:[{sp:"narr", t:"懐かしい顔が道場に増えた。"}]},
    ]},
  ]},
  {id:"ch6_ev_dojo_succession6", category:"dojo", weight:2, chapters:[6], minStudents:2, steps:[
    {sp:"narr", t:"道場の後継をめぐる、静かな話し合いが始まった。最終戦の先にある道場の形を、門下と一緒に考える時間だった。"},
    {choice:[
      {label:"門下の意向を丁寧に聞く", fx:{studentTrust:4, sei:1}, say:[{sp:"narr", t:"道場の未来は、一人の肩から、多くの肩へ移り始めていた。"}]},
      {label:"結論は最終戦の後にする", fx:{attention:1}, say:[{sp:"narr", t:"先送りは、逃げではなく順序だった。"}]},
    ]},
  ]},
  {id:"ch6_ev_seminar_elder", category:"media", weight:2, chapters:[6], minFameRank:3, steps:[
    {sp:"narr", t:"『晩年の戦い方』をテーマにしたセミナーが、異例の満員になった。若手選手の参加が目立った。"},
    {choice:[
      {label:"読みと距離の実技を丁寧に見せる", fx:{sei:2, attention:2, money:120000}, say:[{sp:"narr", t:"若手たちのノートは、びっしりと埋まっていた。"}]},
      {label:"質疑応答を長めに取る", fx:{attention:2, studentTrust:2}, say:[{sp:"narr", t:"質問の熱量が、世代を超えた稽古のようだった。"}]},
    ]},
  ]},
  {id:"ch6_ev_old_rival_rest", category:"sns", weight:2, chapters:[6], steps:[
    {sp:"narr", t:"CLASHに、同世代ライバルの穏やかな近況が流れた。戦いを降りた戦友たちの、静かな晩年だった。"},
    {choice:[
      {label:"近況に短く挨拶を返す", fx:{sei:2}, say:[{sp:"narr", t:"戦友同士の短いやり取りが、古いファンを温めた。"}]},
      {label:"自分の稽古に戻る", fx:{expMain:4}, say:[{sp:"narr", t:"降りた者と、まだ降りない者。道は分かれても、敬意は残る。"}]},
    ]},
  ]},
];
const CH6_STUDENT_DRAMA = [
  {id:"ch6_stu_asakura_question", weight:2, chapters:[6], minStudents:1, steps:[
    {sp:"narr", t:"稽古の後、朝倉唯が真剣な顔で聞いてきた。「先生は、なぜ70歳まで戦うんですか」"},
    {choice:[
      {label:"「見てみたい景色があるからだ」と答える", fx:{studentTrust:4, affection:{asakura:4}}, say:[{sp:"narr", t:"唯はしばらく黙って、深く頷いた。"}]},
      {label:"「お前も、その歳になれば分かる」と笑う", fx:{studentTrust:2, affection:{asakura:3}}, say:[{sp:"narr", t:"唯は不満そうに、けれど嬉しそうに笑った。"}]},
    ]},
  ]},
  {id:"ch6_stu_injury_care6", weight:2, chapters:[6], minStudents:1, steps:[
    {sp:"narr", t:"門下の一人が怪我をした。60代の師のケアの知識と、白鳥恵の助言が、若い体を静かに支えた。"},
    {choice:[
      {label:"ケアの全工程を門下に教える", fx:{studentTrust:4, stat:{teach:0.2}}, say:[{sp:"narr", t:"ケアの技術もまた、継承される武術だった。"}]},
      {label:"専門家への橋渡しに徹する", fx:{sei:1, studentTrust:2}, say:[{sp:"narr", t:"任せるべき場所へ任せる。それも師の仕事だった。"}]},
    ]},
  ]},
  {id:"ch6_stu_documentary6", weight:2, chapters:[6], minStudents:1, steps:[
    {sp:"narr", t:"ドキュメンタリーの取材班が、門下へのインタビューを始めた。弟子たちの語る『先生像』は、自分の知らない自分の姿だった。"},
    {choice:[
      {label:"弟子たちの言葉を静かに受け止める", fx:{studentTrust:3, sei:1}, say:[{sp:"narr", t:"育てた人々の言葉が、晩年の戦いの燃料になった。"}]},
      {label:"照れて稽古に戻る", fx:{attention:1}, say:[{sp:"narr", t:"照れ隠しの稽古は、いつもより少しだけ熱が入った。"}]},
    ]},
  ]},
  {id:"ch6_stu_second_role", weight:2, chapters:[6], minStudents:1, steps:[
    {sp:"narr", t:"最終戦のセコンド編成をめぐり、門下の間で静かな立候補が相次いだ。支える側の席もまた、名誉な席だった。"},
    {choice:[
      {label:"唯と葵を中心に編成する", fx:{studentTrust:4, affection:{asakura:3, kohinata:3}}, say:[{sp:"narr", t:"弟子世代の二人が、最終戦の両脇を固めることになった。"}]},
      {label:"編成は最終戦の直前に決める", fx:{attention:1}, say:[{sp:"narr", t:"門下の目の色が、一斉に真剣になった。"}]},
    ]},
  ]},
];
const CH6_SEASONAL_EVENTS = [
  {id:"ch6_sea_spring_rookie6", category:"seasonal", weight:2, chapters:[6], window:[9,16], steps:[
    {sp:"narr", t:"春。新しい入門者が増える季節。60代の道場の門は、今年も若い世代に開かれていた。"},
    {choice:[
      {label:"体験稽古を丁寧に受け持つ", fx:{sei:2, studentTrust:2}, say:[{sp:"narr", t:"新しい芽が、晩年の道場に静かに増えた。"}]},
      {label:"門下に任せて見守る", fx:{studentTrust:2}, say:[{sp:"narr", t:"任せることも、継承の一部だった。"}]},
    ]},
  ]},
  {id:"ch6_sea_summer_camp6", category:"seasonal", weight:2, chapters:[6], window:[25,32], steps:[
    {sp:"narr", t:"夏の合同合宿。60代の体には厳しい暑さだったが、門下の配慮と医師の条件の範囲で、稽古は回った。"},
    {choice:[
      {label:"読みの講義を中心に担当する", fx:{sei:2, attention:1, stat:{teach:0.2}}, say:[{sp:"narr", t:"合宿の夜の講義は、若手たちに深く残った。"}]},
      {label:"無理のない範囲で実技にも出る", fx:{attention:2, studentTrust:2}, say:[{sp:"narr", t:"汗をかく60代の姿が、合宿の空気を引き締めた。"}]},
    ]},
  ]},
  {id:"ch6_sea_autumn_memorial6", category:"seasonal", weight:2, chapters:[6], window:[33,40], steps:[
    {sp:"narr", t:"秋。旅立った人々を静かに思い出す季節。源田の世代の顔ぶれが、頭をよぎった。"},
    {choice:[
      {label:"墓参と報告の時間を作る", fx:{sei:2}, say:[{sp:"narr", t:"「まだ戦っています」。短い報告が、静かに届いた気がした。"}]},
      {label:"門下と静かな稽古に集中する", fx:{expMain:4, studentTrust:2}, say:[{sp:"narr", t:"稽古の音だけが、秋の道場に響いた。"}]},
    ]},
  ]},
  {id:"ch6_sea_winter_joint6", category:"seasonal", weight:2, chapters:[6], window:[41,48], steps:[
    {sp:"narr", t:"冬の合同稽古。年の瀬の道場に、世代を超えた顔ぶれが集まった。"},
    {choice:[
      {label:"全世代の乱取りを見守り、講評する", fx:{sei:2, studentTrust:3}, say:[{sp:"narr", t:"一年の締めくくりは、継承の確認の場になった。"}]},
      {label:"老師たちとの静かな手合わせに集中する", fx:{expMain:6, stat:{read:0.2}}, say:[{sp:"narr", t:"冬の静けさの中で、読みがまた一段深くなった。"}]},
    ]},
  ]},
];

// ===== 口説き固有イベント（第6章追加分：21名） =====
// 仕様は第123節どおり：flirt 4本（うち1本は贈り物）／ev1（好感25）／デート（好感40・固定2枠＋季節4種）／ev2（好感55）／告白。
// pref の割り当ては第123節の第6章割り当て案を現行名へ読み替えたもの（data-cast.js へ付与済み）。
// 朝倉唯は弟子・年下リスク対象（既存ルールを維持）。
Object.assign(ROMANCE, {
  asakura: {title:"朝倉 唯", flirt:[
      [{sp:"asakura", t:"先生、今日の読みの入り方、スローで見返しても全然分かんなかったです。……直接感じるしかないやつですね"}],
      [{sp:"asakura", t:"流派の型って、覚えるものじゃなくて外していくものなんですね。……先生と稽古すると、毎日その感覚です"}],
      [{sp:"asakura", t:"私、先生の最後の弟子って言われてるの、ちょっと誇らしいんです。……重いけど、誇らしい"}],
      [{sp:"narr", t:"唯に、軽量のトレーニンググローブを贈った。感覚派の弟子への、実用品だ。"},
       {sp:"asakura", t:"わ、私の手にぴったり……！ サイズ、測ってくれたんですか。……大事に使います、先生"}],
    ], ev1:[
      {ep:"asakura-ev1"},
      {sp:"narr", t:"入門から少し経った日。唯が、なぜこの道場の門を叩いたのかを、ぽつりと話し始めた。"},
      {sp:"asakura", t:"私、型に当てはめられるのが、ずっと苦しかったんです。……でも先生の戦いは、型の外側にあるのに、ちゃんと強い。それを見て、ここしかないと思いました"},
      {sp:"asakura", t:"だから、最後の弟子で終わらせないです。……私が、先生の戦いを次の形にします"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、唯を休日の外出に誘った。師弟ではない彼女と会うのは、初めてだった。"},
      {sp:"asakura", t:"え、私ですか……？ 稽古じゃない理由で会うの、初めてで……。で、どこに行くんですか？"},
    ], dateSpots:[
      {label:"武術用品店と公園の散歩", good:true, say:[
        {sp:"asakura", t:"このグローブ、振った時の音が違うんですよ！ ……あ、私、デートでも武術の目線になっちゃう。……でも、先生となら、それも楽しいです"},
        {sp:"narr", t:"公園のベンチで、戦いの話と、他愛ない話が半分ずつ流れた。"},
      ]},
      {label:"賑やかな格闘技イベント会場", good:false, say:[
        {sp:"asakura", t:"……活気は嫌いじゃないけど、今日の私は、先生と静かに話したかったみたいです。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。唯が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"asakura", t:"桜って、散る時の方が綺麗なんですね。……先生の戦いも、そういう綺麗さがある気がします"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"asakura", t:"夏の夕方って、稽古の後の道場みたいな匂いがします。……先生とだと、落ち着きます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"asakura", t:"紅葉の色、深いですね。……歳を重ねるって、こういう色になっていくことなんですかね"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"asakura", t:"雪と温泉。……先生の体のケアにも良さそうです。たまには、そういう日も必要ですよ"},
      ]},
    }, dateOutro:[
      {sp:"asakura", t:"今日の時間、稽古とは違う形で残りました。……先生、また誘ってくださいね"},
      {sp:"narr", t:"帰り道、唯の歩みは軽く、けれど少しだけ名残惜しそうだった。"},
    ], ev2:[
      {ep:"asakura-ev2"},
      {sp:"narr", t:"夜の道場。唯の一人稽古を、静かに見守った。感覚派の動きは、師の読みと混ざり合い、独自の形になり始めていた。"},
      {sp:"asakura", t:"先生。私、先生の戦いを『継ぐ』んじゃないんです。……先生の戦いがあったから生まれる、私の戦いを作るんです"},
      {sp:"asakura", t:"だから、70歳のリング、最後まで見届けさせてください。……セコンドの席で"},
    ], confessOk:[
      {sp:"asakura", t:"……先生。それ、本気で言ってます？ ……私、師弟の線を越えるの、ずっと怖かったんです。でも、先生が先に越えてくれたなら……私も、覚悟します"},
      {sp:"narr", t:"朝倉唯と、気持ちが通じ合った。最後の弟子との、静かで大きな始まりだった。"},
    ], confessNg:[
      {sp:"asakura", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたいです。……格が澄んだら、また来てください"},
    ]},
  huiling: {title:"沈 静玲", flirt:[
      [{sp:"huiling", t:"あなたの円の使い方は、太極の理そのものですね。……流派を越えて、理は一つなのだと感じます"}],
      [{sp:"huiling", t:"フィットネスの生徒たちに、先生の話をよくするんです。……『長く戦う』は、健康の話でもあるんですよ"}],
      [{sp:"huiling", t:"世界を取った頃より、今の方が武術が面白いんです。……先生も、同じ側の人ですね"}],
      [{sp:"narr", t:"静玲に、上質な中国茶の詰め合わせを贈った。円の理を語る人への、静かな贈り物だ。"},
       {sp:"huiling", t:"……あら、この香り。分かっている人の贈り物ですね。……ありがとう。今度、二人でゆっくり淹れましょう"}],
    ], ev1:[
      {ep:"huiling-ev1"},
      {sp:"narr", t:"朝の公園。静玲の太極拳の演武を間近で見た。円の動きは、戦いの形であると同時に、祈りの形でもあった。"},
      {sp:"huiling", t:"若い頃は、勝つために円を使っていました。今は、続けるために円を使っています。……先生の戦いも、同じ円の中にあると感じます"},
      {sp:"huiling", t:"いつか、円の理の全てを、語り合いましょう。……私の理由と、先生の理由を"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、静玲を休日の外出に誘った。演武の場ではない彼女と会うのは、初めてだった。"},
      {sp:"huiling", t:"あら、私を誘ってくださるの。……ふふ、大人の誘いは静かでいいですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"中国茶館でゆっくりお茶", good:true, say:[
        {sp:"huiling", t:"このお茶の香り……故郷を思い出します。……日本で、こんな静かな時間を持てるなんて思わなかった"},
        {sp:"narr", t:"温かいお茶と静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"賑やかなスポーツバー", good:false, say:[
        {sp:"huiling", t:"……活気は嫌いじゃないけれど、今日の私は、静かな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。静玲が小さく「ありがとう」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"huiling", t:"桜は短いから美しいのですね。……私たちの戦いの時間も、同じかもしれません"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"huiling", t:"夏の夕方は、一番の贅沢ですね。……今日は、その贅沢をあなたと分け合えました"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"huiling", t:"紅葉の色は、円熟の色ですね。……歳を重ねることは、悪くないでしょう？"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"huiling", t:"雪と温泉。私の国の冬とは違う温かさですね。……隣にあなたがいるからかしら"},
      ]},
    }, dateOutro:[
      {sp:"huiling", t:"今日の時間、私の心にも静かに残りました。……『円の理』の話、近いうちにしましょうね"},
      {sp:"narr", t:"帰り道、静玲の歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"huiling-ev2"},
      {sp:"narr", t:"フィットネス道場。静玲の指導は、戦いの技術を健康の技術へ翻訳する、見事なものだった。"},
      {sp:"huiling", t:"私の『続ける理由』、聞いてくれますか？ ……若い頃に届かなかった、円の完成形があるんです。あれに届くまで、私は降りられません"},
      {sp:"huiling", t:"……あなたの理由も、いつか聞かせてください。理由を交換した者同士は、もう他人ではないんですよ"},
    ], confessOk:[
      {sp:"huiling", t:"……ふふ。44の私に、その言葉を。……あなたの目には、嘘がありませんね。大人の始まりは、静かで深いものにしましょう"},
      {sp:"narr", t:"沈静玲と、気持ちが通じ合った。円の理を分かち合う者同士の、静かな始まりだった。"},
    ], confessNg:[
      {sp:"huiling", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……円が澄んだら、また来てください"},
    ]},
  shirase: {title:"清水 望美", flirt:[
      [{sp:"shirase", t:"あなたの『静かな強さ』、形の側からずっと見ていました。……今日も、無駄がありませんね"}],
      [{sp:"shirase", t:"形は、嘘がつけないんです。……先生の生き方も、形みたいだと思います"}],
      [{sp:"shirase", t:"引退して普及の側に回っても、形への気持ちは現役のままです。……先生の背中が、証明です"}],
      [{sp:"narr", t:"望美に、形の稽古用の上質な帯を贈った。正統派の職人への、静かな贈り物だ。"},
       {sp:"shirase", t:"……この帯。私の稽古を、ちゃんと見ていてくれたんですね。……ありがとうございます。大事に使います"}],
    ], ev1:[
      {ep:"shirase-ev1"},
      {sp:"narr", t:"道場で、望美の形の演武を間近で見た。一つ一つの動きに、積み重ねた時間の重さがあった。"},
      {sp:"shirase", t:"形の女王、なんて呼ばれたこともありました。……でも私にとって形は、女王の冠じゃなくて、自分との約束なんです"},
      {sp:"shirase", t:"先生の戦いも、きっと同じ約束の上にある。……そう感じています"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、望美を休日の外出に誘った。演武の場ではない彼女と会うのは、初めてだった。"},
      {sp:"shirase", t:"私を、誘ってくださるんですか。……ふふ、形の外の時間ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"美術館で静かに作品を眺める", good:true, say:[
        {sp:"shirase", t:"静かな場所で、良いものを静かに見る。……私の好きな時間の使い方です。先生も、同じ側の人ですね"},
        {sp:"narr", t:"作品と静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"賑やかな格闘技イベント会場", good:false, say:[
        {sp:"shirase", t:"……活気は嫌いじゃないけれど、今日の私は、静かな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。望美が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"shirase", t:"桜の散り際は、形の終わりの所作に似ています。……美しい終わり方を、私も覚えたいです"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"shirase", t:"夏の夕方の静けさは、稽古の後の道場に似ています。……落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"shirase", t:"紅葉は、円熟の色。……歳を重ねた形は、こういう色になるといいですね"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"shirase", t:"雪の静けさは、形の始まる前の静けさに似ています。……先生と見る雪は、特別ですね"},
      ]},
    }, dateOutro:[
      {sp:"shirase", t:"今日の時間、私の形にも静かに残りました。……また、誘ってくださいね"},
      {sp:"narr", t:"帰り道、望美の歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"shirase-ev2"},
      {sp:"narr", t:"夕方の道場。望美の一人の稽古を見守った。形の一つ一つが、自分との約束を確認する儀式のようだった。"},
      {sp:"shirase", t:"私が形を続ける理由は、単純なんです。……約束を守る自分でいたい。それだけなんです"},
      {sp:"shirase", t:"先生の約束は、何ですか。……いつか、聞かせてください"},
    ], confessOk:[
      {sp:"shirase", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。静かで深い始まりにしましょう"},
      {sp:"narr", t:"清水望美と、気持ちが通じ合った。正統派同士の、静かな始まりだった。"},
    ], confessNg:[
      {sp:"shirase", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……形が澄んだら、また来てください"},
    ]},
  natsume: {title:"永野 茱莉亜", flirt:[
      [{sp:"natsume", t:"先生の物語、ドラマの企画書にしたら絶対通りますよ。……四刀流の私が言うんだから、間違いないです"}],
      [{sp:"natsume", t:"看護師の目で見ると、先生の体の管理、プロの仕事なんです。……でも、たまには甘やかしてくださいね"}],
      [{sp:"natsume", t:"リングと舞台と病院。全部、私の戦う場所です。……先生の『場所を選ばない強さ』、憧れます"}],
      [{sp:"narr", t:"茱莉亜に、台本を入れる上質なファイルケースを贈った。四刀流の彼女への、実用的な贈り物だ。"},
       {sp:"natsume", t:"わ、これ、稽古と撮影の両方で使えるやつです。……私の生活、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"natsume-ev1"},
      {sp:"narr", t:"稽古場。茱莉亜の明るい笑顔の奥に、四つの世界を渡り歩く覚悟の重さが見えた。"},
      {sp:"natsume", t:"よく『器用貧乏』って言われるんです。……でも私、四つの世界のどれも、本気なんですよ"},
      {sp:"natsume", t:"先生は一つの道を51年。……その重さの前では、私の四刀流なんて、まだまだ軽いんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、茱莉亜を休日の外出に誘った。稽古の場ではない彼女と会うのは、初めてだった。"},
      {sp:"natsume", t:"え、私を誘うんですか。……ふふ、四刀流のスケジュールの隙間、空けますよ。どこに行くんですか？"},
    ], dateSpots:[
      {label:"撮影スタジオの見学", good:true, say:[
        {sp:"natsume", t:"ここ、私の戦う場所の一つです。……先生に舞台側の私を見てもらえるの、なんだか新しい気持ちです"},
        {sp:"narr", t:"スタジオの明るさの中で、女優としての彼女の顔が新鮮に映った。"},
      ]},
      {label:"静かな図書館", good:false, say:[
        {sp:"natsume", t:"……静かなのは嫌いじゃないけど、今日の私は、もう少し賑やかな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは明るい通りを選んだ。茱莉亜が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"natsume", t:"桜の季節は、始まりの季節ですね。……私の四刀流も、毎年ここから仕切り直しです"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"natsume", t:"夏の夕方は、撮影の合間の休憩みたいです。……先生とだと、素に戻れます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"natsume", t:"紅葉の色は、円熟の色ですね。……私も歳を重ねたら、こういう深さが欲しいです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"natsume", t:"雪と温泉。看護師の私が言うのもなんですが、先生の体には最高の組み合わせです"},
      ]},
    }, dateOutro:[
      {sp:"natsume", t:"今日の時間、四つの世界のどこにもない、大事な時間でした。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、茱莉亜の歩みは軽く、明るかった。"},
    ], ev2:[
      {ep:"natsume-ev2"},
      {sp:"narr", t:"撮影スタジオの袖。出番を待つ茱莉亜の横顔は、稽古場の彼女とは違う集中を見せていた。"},
      {sp:"natsume", t:"私が四刀流を続ける理由は、単純なんです。……どの世界の私も、嘘じゃないから"},
      {sp:"natsume", t:"先生の一刀は、51年分の嘘のなさですよね。……いつか、その重さの話、聞かせてください"},
    ], confessOk:[
      {sp:"natsume", t:"……先生。それ、本気ですか。……四つの世界の私全部で受け止めます。……大人の始まりにしましょう"},
      {sp:"narr", t:"永野茱莉亜と、気持ちが通じ合った。四刀流の彼女との、明るく深い始まりだった。"},
    ], confessNg:[
      {sp:"natsume", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},
  mino: {title:"宇佐 麗華", flirt:[
      [{sp:"mino", t:"……先生の演武、全部見ています。言葉は、要りませんね"}],
      [{sp:"mino", t:"形は、黙って語るもの。……先生の戦いも、同じだと思います"}],
      [{sp:"mino", t:"無口なのは、言葉がないからじゃないんです。……形の中に、全部あるからです"}],
      [{sp:"narr", t:"麗華に、演武用の上質な手拭いを贈った。無口な職人への、静かな贈り物だ。"},
       {sp:"mino", t:"……ありがとうございます。……大事に、使います"}],
    ], ev1:[
      {ep:"mino-ev1"},
      {sp:"narr", t:"静謐な道場。麗華の形は、音のない音楽のようだった。"},
      {sp:"mino", t:"……形は、自分を律するものです。誰に見せるためでも、ないんです"},
      {sp:"mino", t:"……でも、先生に見てもらうのは、別です。……分かってくれる人の目は、違うから"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、麗華を休日の外出に誘った。演武の場ではない彼女と会うのは、初めてだった。"},
      {sp:"mino", t:"……私を、誘うんですか。……分かりました。どこへ、行きますか"},
    ], dateSpots:[
      {label:"静かな喫茶店", good:true, say:[
        {sp:"mino", t:"……静かな場所は、好きです。……先生とだと、沈黙も、苦じゃありません"},
        {sp:"narr", t:"温かい飲み物と静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"賑やかな格闘技イベント会場", good:false, say:[
        {sp:"mino", t:"……活気は、嫌いじゃないです。……でも今日は、静かな方が、よかったです。……誘ってくれた気持ちは、嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。麗華が小さく頭を下げた。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"mino", t:"……桜は、散る時が一番、形が決まります"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"mino", t:"……夏の夕方は、稽古の後の静けさに、似ています"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"mino", t:"……紅葉は、円熟の色です。……先生の形も、この色です"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"mino", t:"……雪の静けさは、形の始まる前に、似ています"},
      ]},
    }, dateOutro:[
      {sp:"mino", t:"……今日の時間、形の中に残りました。……また、誘ってください"},
      {sp:"narr", t:"帰り道、麗華の歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"mino-ev2"},
      {sp:"narr", t:"演武大会の舞台。麗華の形は、会場の空気を静かに変えた。"},
      {sp:"mino", t:"……私が形を続ける理由は、一つだけです。……自分との約束を、守り続けるためです"},
      {sp:"mino", t:"……先生の約束も、いつか。……聞かせてください"},
    ], confessOk:[
      {sp:"mino", t:"……私に、その言葉を。……分かりました。……静かで、深い始まりに、しましょう"},
      {sp:"narr", t:"宇佐麗華と、気持ちが通じ合った。無口な職人同士の、静かな始まりだった。"},
    ], confessNg:[
      {sp:"mino", t:"……ごめんなさい。今のあなたには、まだ戦いの方が、大事みたいです。……形が澄んだら、また来てください"},
    ]},
  igari: {title:"猪狩 美咲", flirt:[
      [{sp:"igari", t:"先生！ 私の突撃、今日も止まらなかったですよ。……60代の読みにだけは、いつも壁を感じます"}],
      [{sp:"igari", t:"スタミナで押し切るのが私の戦い方。……先生の『押し切らない戦い方』、真逆で面白いんです"}],
      [{sp:"igari", t:"止まらない突撃娘、って呼ばれてますけど、止まる場所は分かってます。……先生の前とか"}],
      [{sp:"narr", t:"美咲に、軽量の新しいグローブを贈った。突撃娘への、実用的な贈り物だ。"},
       {sp:"igari", t:"わ、私の突撃用にぴったりです！ ……先生、私の戦い方、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"igari-ev1"},
      {sp:"narr", t:"ジム。美咲のミット打ちは、突撃という言葉そのままの迫力だった。"},
      {sp:"igari", t:"私、考える前に体が動くタイプなんです。……でも先生と組むと、考える間もなく読まれてる。あれが『読み』なんですね"},
      {sp:"igari", t:"私も歳を重ねたら、先生みたいな戦い方ができるんですかね。……その時まで、突撃し続けます"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、美咲を休日の外出に誘った。ジムではない彼女と会うのは、初めてだった。"},
      {sp:"igari", t:"え、私ですか！ ……稽古じゃない理由で会うの、初めてで緊張します。で、どこに行くんですか？"},
    ], dateSpots:[
      {label:"スポーツ用品店でグローブの品定め", good:true, say:[
        {sp:"igari", t:"このグローブ、振った時の音が違います！ ……あ、私、デートでも格闘技の目線になっちゃう。……でも、先生となら、それも楽しいです"},
        {sp:"narr", t:"店の明るさの中で、美咲の笑顔が弾けた。"},
      ]},
      {label:"静かな美術館", good:false, say:[
        {sp:"igari", t:"……静かなのは嫌いじゃないけど、今日の私は、もう少し動ける場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは明るい通りを選んだ。美咲が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"igari", t:"桜の下を走ったら気持ちよさそうです！ ……あ、デートでしたね。ゆっくり歩きます"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"igari", t:"夏の夕方は、練習後のジムみたいな匂いがします。……先生とだと、落ち着きます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"igari", t:"紅葉の色、深いですね。……突撃だけじゃない深さを、私も覚えたいです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"igari", t:"雪と温泉。……先生の体のケアにも良さそうです。たまには、止まる日も必要ですよ"},
      ]},
    }, dateOutro:[
      {sp:"igari", t:"今日の時間、突撃とは違う形で残りました。……先生、また誘ってくださいね"},
      {sp:"narr", t:"帰り道、美咲の歩みは軽く、けれど少しだけ名残惜しそうだった。"},
    ], ev2:[
      {ep:"igari-ev2"},
      {sp:"narr", t:"試合前の控室。バンテージを巻く美咲の手は、静かで確かだった。"},
      {sp:"igari", t:"私が突撃を続ける理由は、単純なんです。……止まったら、私じゃなくなる気がするから"},
      {sp:"igari", t:"先生の『止まらない理由』も、いつか聞かせてください。……リングの外の話として"},
    ], confessOk:[
      {sp:"igari", t:"……先生。それ、本気で言ってます？ ……私、突撃しかできないと思ってました。止まる場所が、先生の隣なら……悪くないです"},
      {sp:"narr", t:"猪狩美咲と、気持ちが通じ合った。突撃娘との、熱く静かな始まりだった。"},
    ], confessNg:[
      {sp:"igari", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたいです。……格が澄んだら、また来てください"},
    ]},
  seira: {title:"伊澤 月華", flirt:[
      [{sp:"seira", t:"ママになっても、女王の椅子は譲っていません。……先生の『長く戦う』は、私の道標なんです"}],
      [{sp:"seira", t:"夫婦のVlog、見てくれました？ ……戦う母の日常、結構好評なんですよ"}],
      [{sp:"seira", t:"復帰の時、周りは止めました。……でも先生の背中があったから、戻ってこられたんです"}],
      [{sp:"narr", t:"月華に、家族で使える上質なタオルのセットを贈った。ママファイターへの、温かい贈り物だ。"},
       {sp:"seira", t:"わ、家族の分まで。……私の生活、ちゃんと見ていてくれたんですね。ありがとうございます"}],
    ], ev1:[
      {ep:"seira-ev1"},
      {sp:"narr", t:"MMAジムのケージ際。月華の構えには、女王の静かな圧があった。"},
      {sp:"seira", t:"出産と復帰の間で、私、何度も辞めようと思ったんです。……でも、戦う母の姿を、子供に見せたかった"},
      {sp:"seira", t:"先生の51年は、その気持ちの何倍もの重さですよね。……いつか、ゆっくり聞かせてください"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、月華を休日の外出に誘った。ケージの外の彼女と会うのは、初めてだった。"},
      {sp:"seira", t:"私を誘ってくださるんですか。……ふふ、女王の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"明るいカフェで穏やかな時間", good:true, say:[
        {sp:"seira", t:"こういう穏やかな時間、戦う母には一番の贅沢なんです。……先生とだと、女王の顔を下ろせます"},
        {sp:"narr", t:"カフェの明るさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"酒場風の賑やかな店", good:false, say:[
        {sp:"seira", t:"……活気は嫌いじゃないけれど、今日の私は、穏やかな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。月華が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"seira", t:"桜の季節は、家族で歩くのが一番です。……今日は、先生と歩けてよかった"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"seira", t:"夏の夕方は、練習後のジムの匂いがします。……先生とだと、落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"seira", t:"紅葉の色は、円熟の色ですね。……私も歳を重ねたら、女王のまま円熟したいです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"seira", t:"雪と温泉。……戦う母にも、休む日は必要ですね。先生も、同じですよ"},
      ]},
    }, dateOutro:[
      {sp:"seira", t:"今日の時間、女王の私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、月華の歩みは穏やかで、明るかった。"},
    ], ev2:[
      {ep:"seira-ev2"},
      {sp:"narr", t:"ジムのキッズクラス。月華の優しい声が、子供たちの緊張をほぐしていた。"},
      {sp:"seira", t:"私が戦い続ける理由は、子供たちなんです。……戦う大人の背中を、次の世代に見せたい"},
      {sp:"seira", t:"先生の背中は、何世代分ですか。……いつか、数えさせてください"},
    ], confessOk:[
      {sp:"seira", t:"……先生。それ、本気ですか。……女王の椅子より重い言葉ですね。……受け止めます。大人の始まりにしましょう"},
      {sp:"narr", t:"伊澤月華と、気持ちが通じ合った。無敗の女王との、穏やかで深い始まりだった。"},
    ], confessNg:[
      {sp:"seira", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},

  kanazawa: {title:"渡辺 花菜", flirt:[
      [{sp:"kanazawa", t:"遅咲きの転向は、先生の『長く続ける』があったから選べた道なんです。……今日も、その背中を追わせてください"}],
      [{sp:"kanazawa", t:"柔道の型は体に残ります。……総合格闘技のリングでも、最後は柔道が私を支えるんです"}],
      [{sp:"kanazawa", t:"海外挑戦の時、先生の言葉を何度も思い出しました。……『続ける理由』は、武器になるんです"}],
      [{sp:"narr", t:"花菜に、海外遠征でも使える上質な道着バッグを贈った。遅咲きの挑戦者への、実用的な贈り物だ。"},
       {sp:"kanazawa", t:"わ、私の遠征用にぴったりです。……私の戦い方、ちゃんと見ていてくれたんですね"}],
    ], ev1:[
      {ep:"kanazawa-ev1"},
      {sp:"narr", t:"柔道場。花菜の投げの稽古は、遅咲きとは思えない完成度だった。"},
      {sp:"kanazawa", t:"転向を決めた時、周りは『今さら』と言いました。……でも、始めるのに遅すぎることはないって、先生の背中が教えてくれたんです"},
      {sp:"kanazawa", t:"だから私も、誰かの『今さら』を否定できる背中になりたいんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、花菜を休日の外出に誘った。畳の外の彼女と会うのは、初めてだった。"},
      {sp:"kanazawa", t:"私を誘ってくださるんですか。……ふふ、遅咲きの休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"海外風の明るいカフェ", good:true, say:[
        {sp:"kanazawa", t:"海外のカフェの空気、遠征を思い出します。……先生とだと、旅の話が尽きませんね"},
        {sp:"narr", t:"カフェの明るさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"じっと座る静かな茶会", good:false, say:[
        {sp:"kanazawa", t:"……静かなのは嫌いじゃないけれど、今日の私は、もう少し動ける場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは明るい通りを選んだ。花菜が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"kanazawa", t:"桜の季節は、始まりの季節ですね。……遅咲きの私には、特別な季節なんです"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"kanazawa", t:"夏の夕方は、遠征先の夕方みたいです。……先生とだと、落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"kanazawa", t:"紅葉の色は、円熟の色ですね。……遅く咲く花も、深い色になれるんですね"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"kanazawa", t:"雪と温泉。……体のケアにも最高の組み合わせです。先生も、たまには休んでくださいね"},
      ]},
    }, dateOutro:[
      {sp:"kanazawa", t:"今日の時間、遅咲きの私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、花菜の歩みは穏やかで、明るかった。"},
    ], ev2:[
      {ep:"kanazawa-ev2"},
      {sp:"narr", t:"夕方の柔道場。若手に技を教える花菜の声は、教える側の完成度を見せていた。"},
      {sp:"kanazawa", t:"私が戦い続ける理由は、遅咲きの証明なんです。……始める勇気を、次の誰かに渡すためです"},
      {sp:"kanazawa", t:"先生の証明は、何ですか。……いつか、聞かせてください"},
    ], confessOk:[
      {sp:"kanazawa", t:"……先生。それ、本気ですか。……遅咲きの私にも、こういう始まりがあるんですね。……大人の始まりにしましょう"},
      {sp:"narr", t:"渡辺花菜と、気持ちが通じ合った。遅咲きの挑戦者との、穏やかで深い始まりだった。"},
    ], confessNg:[
      {sp:"kanazawa", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},
  tomoe: {title:"角田 秋乃", flirt:[
      [{sp:"tomoe", t:"先生！ 今日の巴投げ、自分でもびっくりするくらい決まりました！ ……読みの入り方、先生の真似なんです"}],
      [{sp:"tomoe", t:"天真爛漫って言われますけど、投げの時は真剣なんですよ。……その切り替えが、私の武器です"}],
      [{sp:"tomoe", t:"巴投げ一筋の職人、って呼ばれるのが一番嬉しいんです。……先生の一筋と、同じ匂いがします"}],
      [{sp:"narr", t:"秋乃に、投げ稽古用の上質な柔道着の帯を贈った。巴投げの職人への、実用的な贈り物だ。"},
       {sp:"tomoe", t:"わ、この帯、締めた時の感触が全然違います！ ……私の技、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"tomoe-ev1"},
      {sp:"narr", t:"柔道場。秋乃の巴投げは、豪快さと精密さが同居する職人の技だった。"},
      {sp:"tomoe", t:"巴投げって、自分の体を投げ出す技なんです。……怖くないかって聞かれますけど、信じて投げるのが一番強いんです"},
      {sp:"tomoe", t:"先生の戦いも、『信じて入る』瞬間がありますよね。……あれ、私の憧れなんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、秋乃を休日の外出に誘った。畳の外の彼女と会うのは、初めてだった。"},
      {sp:"tomoe", t:"え、私ですか！ ……稽古じゃない理由で会うの、初めてで緊張します。で、どこに行くんですか？"},
    ], dateSpots:[
      {label:"明るい公園を散歩", good:true, say:[
        {sp:"tomoe", t:"公園の空気、気持ちいいですね！ ……先生と歩くと、いつもの公園が特別に見えます"},
        {sp:"narr", t:"公園の明るさの中で、秋乃の笑顔が弾けた。"},
      ]},
      {label:"格式の高い高級レストラン", good:false, say:[
        {sp:"tomoe", t:"……美味しいけど、今日の私は、もう少し気楽な場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは明るい通りを選んだ。秋乃が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"tomoe", t:"桜の下って、投げの決まった瞬間みたいに気持ちいいです！ ……先生と見られてよかった"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"tomoe", t:"夏の夕方は、練習後の道場みたいな匂いがします。……先生とだと、落ち着きます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"tomoe", t:"紅葉の色、深いですね。……職人の技も、こういう深さが目標です"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"tomoe", t:"雪と温泉。……先生の体のケアにも良さそうです。たまには、投げない日も必要ですよ"},
      ]},
    }, dateOutro:[
      {sp:"tomoe", t:"今日の時間、投げとは違う形で残りました。……先生、また誘ってくださいね"},
      {sp:"narr", t:"帰り道、秋乃の歩みは軽く、明るかった。"},
    ], ev2:[
      {ep:"tomoe-ev2"},
      {sp:"narr", t:"大会会場の畳。秋乃の集中は、天真爛漫な普段とは別人の静けさだった。"},
      {sp:"tomoe", t:"私が巴投げを続ける理由は、単純なんです。……この技が、私を一番私らしくしてくれるから"},
      {sp:"tomoe", t:"先生の『らしくある技』は何ですか。……いつか、聞かせてください"},
    ], confessOk:[
      {sp:"tomoe", t:"……先生。それ、本気で言ってます？ ……私、職人の顔しか見せてないと思ってました。……先生の隣なら、素の私でいられます"},
      {sp:"narr", t:"角田秋乃と、気持ちが通じ合った。巴投げの職人との、明るく深い始まりだった。"},
    ], confessNg:[
      {sp:"tomoe", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},
  erica: {title:"芝田 リエール", flirt:[
      [{sp:"erica", t:"美容と護身、二つの事業の根は同じなんです。……『自分を守る』という一点で、つながっているんですよ"}],
      [{sp:"erica", t:"先生の道場経営の話、経営者として本当に勉強になります。……長く続ける仕組みの話、今度じっくり"}],
      [{sp:"erica", t:"セレブ先生、なんて呼ばれますけど、中身は現場の人間です。……先生には、分かってもらえますよね"}],
      [{sp:"narr", t:"リエールに、上質なハンドケアのセットを贈った。美容事業の経営者への、気が利いた贈り物だ。"},
       {sp:"erica", t:"あら、この質の良さ。……分かっている人の贈り物ですね。ありがとう、大事に使います"}],
    ], ev1:[
      {ep:"erica-ev1"},
      {sp:"narr", t:"護身セミナーの会場。リエールの講師姿は、経営者の顔と現場の顔が重なる、完成されたものだった。"},
      {sp:"erica", t:"護身を『セレブの嗜み』で終わらせたくないんです。……本当に守れる技術を、本当に必要な人に届けたい"},
      {sp:"erica", t:"先生の道場の在り方は、その理想の形なんです。……だから、学びに来ているんですよ"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、リエールを休日の外出に誘った。仕事の場ではない彼女と会うのは、初めてだった。"},
      {sp:"erica", t:"私を誘ってくださるの。……ふふ、経営者の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"上品なカフェで仕事の合間の時間", good:true, say:[
        {sp:"erica", t:"こういう上品な静けさ、私の好きな時間の使い方です。……先生も、同じ側の人ですね"},
        {sp:"narr", t:"カフェの静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"汗の匂いのするジムの見学", good:false, say:[
        {sp:"erica", t:"……現場の空気は嫌いじゃないけれど、今日の私は、休日の顔でいたかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな通りを選んだ。リエールが小さく「ありがとう」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"erica", t:"桜の季節は、事業の始まりの季節でもあります。……先生との時間も、始まりの色ですね"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"erica", t:"夏の夕方は、仕事の合間の一番の贅沢です。……今日は、その贅沢をあなたと分け合えました"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"erica", t:"紅葉の色は、円熟の色ですね。……経営も武術も、歳を重ねて深くなるものです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"erica", t:"雪と温泉。美容の側から言っても、最高の組み合わせです。……先生の体にも、きっと良いですよ"},
      ]},
    }, dateOutro:[
      {sp:"erica", t:"今日の時間、経営者の私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、リエールの歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"erica-ev2"},
      {sp:"narr", t:"自社スタジオ。リエールの護身の型は、実用と美しさが同居する、彼女だけの形だった。"},
      {sp:"erica", t:"私が二つの事業を続ける理由は、一つなんです。……『守れる自分』を、増やしたいから"},
      {sp:"erica", t:"先生の理由も、いつか聞かせてください。……経営者同士、武術家同士の話として"},
    ], confessOk:[
      {sp:"erica", t:"……ふふ。私に、その言葉を。……あなたの目には、嘘がありませんね。大人の始まりは、静かで深いものにしましょう"},
      {sp:"narr", t:"芝田リエールと、気持ちが通じ合った。経営者同士の、静かで深い始まりだった。"},
    ], confessNg:[
      {sp:"erica", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},
  saki: {title:"川野 亜紀", flirt:[
      [{sp:"saki", t:"殺陣の型は、斬るためではなく、納めるためのものです。……先生の『納める』動きと、根が同じなんです"}],
      [{sp:"saki", t:"隠し武器の話は、内緒ですよ。……先生にだけ、少しだけ教えますけど"}],
      [{sp:"saki", t:"女性の殺陣師は、まだ少ないんです。……道を切り開く者の背中として、先生を見ています"}],
      [{sp:"narr", t:"亜紀に、木刀の手入れ用の上質な椿油を贈った。殺陣師への、気が利いた贈り物だ。"},
       {sp:"saki", t:"……この油の質。道具を大事にする人の贈り物ですね。ありがとうございます、大事に使います"}],
    ], ev1:[
      {ep:"saki-ev1"},
      {sp:"narr", t:"稽古場。亜紀の殺陣の型は、美しさと実用が静かに同居していた。"},
      {sp:"saki", t:"殺陣は『斬る演技』だと思われがちです。……でも本当は、相手を傷つけずに魅せる、護りの技術なんです"},
      {sp:"saki", t:"先生の戦いも、護りの心が根にある。……そう感じて、学びに来ているんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、亜紀を休日の外出に誘った。稽古の場ではない彼女と会うのは、初めてだった。"},
      {sp:"saki", t:"私を誘ってくださるんですか。……ふふ、殺陣師の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"時代劇の町並みのような通りを散歩", good:true, say:[
        {sp:"saki", t:"この町並み、私の世界の空気です。……先生と歩くと、型の外の時間も悪くありませんね"},
        {sp:"narr", t:"古い町並みの静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"最新の商業施設", good:false, say:[
        {sp:"saki", t:"……賑やかさは嫌いじゃないけれど、今日の私は、静かな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。亜紀が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"saki", t:"桜の散り際は、型の終わりの所作に似ています。……美しい終わり方を、私も覚えたいです"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"saki", t:"夏の夕方の静けさは、稽古の後の空気に似ています。……落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"saki", t:"紅葉は、円熟の色。……歳を重ねた型は、こういう色になるといいですね"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"saki", t:"雪の静けさは、型の始まる前の静けさに似ています。……先生と見る雪は、特別ですね"},
      ]},
    }, dateOutro:[
      {sp:"saki", t:"今日の時間、私の型にも静かに残りました。……また、誘ってくださいね"},
      {sp:"narr", t:"帰り道、亜紀の歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"saki-ev2"},
      {sp:"narr", t:"夕方の稽古場。亜紀の型を納める所作は、一日の終わりの儀式のようだった。"},
      {sp:"saki", t:"私が殺陣を続ける理由は、護りの心を形に残すためなんです。……形は、言葉より長く残りますから"},
      {sp:"saki", t:"先生の形も、長く残るものです。……いつか、その話を聞かせてください"},
    ], confessOk:[
      {sp:"saki", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。静かで深い始まりにしましょう"},
      {sp:"narr", t:"川野亜紀と、気持ちが通じ合った。殺陣師との、静かで深い始まりだった。"},
    ], confessNg:[
      {sp:"saki", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……型が澄んだら、また来てください"},
    ]},
  sanada: {title:"松田 真奈", flirt:[
      [{sp:"sanada", t:"一人で撮って、一人で編集して、一人で戦う。……先生の試合、撮らせてくれたら、私の最高傑作にします"}],
      [{sp:"sanada", t:"映像は、戦いの『間』を残せるんです。……先生の間は、撮る側にとって宝なんですよ"}],
      [{sp:"sanada", t:"女侍のクリエイターって呼ばれるんですけど、中身は職人です。……先生と同じ側の人間だと思います"}],
      [{sp:"narr", t:"真奈に、撮影用の上質なレンズクロスと小型ライトを贈った。一人制作のクリエイターへの、実用的な贈り物だ。"},
       {sp:"sanada", t:"わ、これ現場で一番使うやつです。……私の仕事、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"sanada-ev1"},
      {sp:"narr", t:"撮影現場。真奈の指示は的確で、一人制作とは思えない完成度だった。"},
      {sp:"sanada", t:"一人で作るのは、孤独なんですけど、自由なんです。……誰の型にも当てはめられない戦いを、映像に残したくて"},
      {sp:"sanada", t:"先生の戦いも、型の外側の自由ですよね。……だから、撮りたいんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、真奈を休日の外出に誘った。撮影の場ではない彼女と会うのは、初めてだった。"},
      {sp:"sanada", t:"え、私を誘うんですか。……ふふ、被写体じゃない私と会うのは初めてですね。どこに行くんですか？"},
    ], dateSpots:[
      {label:"映像機材店を一緒に回る", good:true, say:[
        {sp:"sanada", t:"このレンズの抜け感、見てください！ ……あ、私、デートでも機材の目線になっちゃう。……でも、先生となら、それも楽しいです"},
        {sp:"narr", t:"機材店の明るさの中で、真奈の職人の顔が新鮮に映った。"},
      ]},
      {label:"静かな庭園を散策", good:false, say:[
        {sp:"sanada", t:"……静かなのは嫌いじゃないけど、今日の私は、もう少し動ける場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは明るい通りを選んだ。真奈が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"sanada", t:"桜の散り際は、映像にすると一番映えるんです。……今日は、撮るより見る日ですね"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"sanada", t:"夏の夕方は、撮影のゴールデンタイムです。……先生とだと、カメラを置いておけます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"sanada", t:"紅葉の色は、円熟の色ですね。……映像の色作りでも、一番難しい色なんです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"sanada", t:"雪景色は、撮る側の憧れです。……今日は、先生と見るだけにします"},
      ]},
    }, dateOutro:[
      {sp:"sanada", t:"今日の時間、映像には残らないけど、私の中に残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、真奈の歩みは軽く、明るかった。"},
    ], ev2:[
      {ep:"sanada-ev2"},
      {sp:"narr", t:"夜の撮影現場。モニターを見つめる真奈の横顔は、職人の集中そのものだった。"},
      {sp:"sanada", t:"私が映像を続ける理由は、戦いの『本当の姿』を残すためなんです。……編集で盛らない姿を"},
      {sp:"sanada", t:"先生の戦いは、盛らなくていい戦いです。……いつか、長編で撮らせてください"},
    ], confessOk:[
      {sp:"sanada", t:"……先生。それ、本気で言ってます？ ……私、撮る側でいるのが当たり前だと思ってました。……先生の隣に立つ側も、悪くないですね"},
      {sp:"narr", t:"松田真奈と、気持ちが通じ合った。一人制作の職人との、明るく深い始まりだった。"},
    ], confessNg:[
      {sp:"sanada", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},
  emma: {title:"ジェシカ・ガリティ", flirt:[
      [{sp:"emma", t:"弓道の『静』と、先生の『動』。根は同じだと、いつも感じています。……今日も、その根の話をしましょう"}],
      [{sp:"emma", t:"流鏑馬の衣装を着ると、背筋が自然と伸びるんです。……型が人を育てるのは、万国共通ですね"}],
      [{sp:"emma", t:"伝統を世界に伝える仕事は、橋渡しなんです。……先生の戦いも、世代の橋渡しですね"}],
      [{sp:"narr", t:"ジェシカに、弓道の稽古用の上質な弽（ゆがけ）の手入れ用品を贈った。伝統の担い手への、静かな贈り物だ。"},
       {sp:"emma", t:"……この心遣い。伝統を分かっている人の贈り物ですね。ありがとう、大事に使います"}],
    ], ev1:[
      {ep:"emma-ev1"},
      {sp:"narr", t:"弓道場。ジェシカの射の姿勢は、静けさそのものが力になることを教えていた。"},
      {sp:"emma", t:"弓道は、的を射る前に、自分を射る武道なんです。……先生の読みも、自分との戦いの深さですね"},
      {sp:"emma", t:"国は違っても、根は同じ。……そのことを、先生の背中が証明してくれています"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、ジェシカを休日の外出に誘った。道場の外の彼女と会うのは、初めてだった。"},
      {sp:"emma", t:"私を誘ってくださるの。……ふふ、アンバサダーの休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"神社の参道を歩く", good:true, say:[
        {sp:"emma", t:"参道の静けさ、私の好きな日本の顔です。……先生と歩くと、その静けさが深くなります"},
        {sp:"narr", t:"参道の静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"賑やかな繁華街", good:false, say:[
        {sp:"emma", t:"……賑やかさは嫌いじゃないけれど、今日の私は、静かな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。ジェシカが小さく「ありがとう」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"emma", t:"桜は、日本の心そのものですね。……散り際の美しさは、射の終わりの所作に似ています"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"emma", t:"夏の夕方の静けさは、弓道場の夕方に似ています。……落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"emma", t:"紅葉は、円熟の色。……歳を重ねた射は、こういう色になるといいですね"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"emma", t:"雪の静けさは、射の始まる前の静けさに似ています。……先生と見る雪は、特別ですね"},
      ]},
    }, dateOutro:[
      {sp:"emma", t:"今日の時間、私の心にも静かに残りました。……また、誘ってくださいね"},
      {sp:"narr", t:"帰り道、ジェシカの歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"emma-ev2"},
      {sp:"narr", t:"馬場。流鏑馬の衣装をまとったジェシカの姿は、伝統と国際性が重なる、彼女だけの形だった。"},
      {sp:"emma", t:"私が伝統を伝える理由は、根を残すためなんです。……根が残れば、枝葉は時代ごとに生まれ変わります"},
      {sp:"emma", t:"先生の道場も、根の場所ですね。……いつか、その話を聞かせてください"},
    ], confessOk:[
      {sp:"emma", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。静かで深い始まりにしましょう"},
      {sp:"narr", t:"ジェシカ・ガリティと、気持ちが通じ合った。伝統の橋渡しをする者同士の、静かな始まりだった。"},
    ], confessNg:[
      {sp:"emma", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……心が澄んだら、また来てください"},
    ]},
  fukumori: {title:"幸田 唯", flirt:[
      [{sp:"fukumori", t:"護身の第一歩は、技じゃなくて声なんです。……『嫌だ』と言えることが、全ての始まりなんですよ"}],
      [{sp:"fukumori", t:"境界線を引くことは、冷たさじゃないんです。……自分を大事にする技術なんです"}],
      [{sp:"fukumori", t:"先生の道場の空気、生徒さんが安心して声を出せる空気ですね。……あれが、本当の強さだと思います"}],
      [{sp:"narr", t:"唯に、声のケアにも使える上質な蜂蜜と喉飴のセットを贈った。声を教える人への、温かい贈り物だ。"},
       {sp:"fukumori", t:"わ、私の仕事を分かってくれている贈り物ですね。……ありがとうございます、大事に使います"}],
    ], ev1:[
      {ep:"fukumori-ev1"},
      {sp:"narr", t:"護身講座の教室。唯の声は、受講生の緊張を静かにほぐしていた。"},
      {sp:"fukumori", t:"私の講座では、まず『逃げていい』『声を出していい』を教えるんです。……戦うことは、最後の選択肢なんですよ"},
      {sp:"fukumori", t:"先生の戦いは、その先にある本当の強さですね。……だから、学びに来ているんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、唯を休日の外出に誘った。講座の場ではない彼女と会うのは、初めてだった。"},
      {sp:"fukumori", t:"私を誘ってくださるんですか。……ふふ、講師の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"穏やかなカフェで静かな時間", good:true, say:[
        {sp:"fukumori", t:"こういう穏やかな場所で、安心して話せる。……私の講座が目指す空気、そのものです"},
        {sp:"narr", t:"カフェの穏やかさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"大音量の賑やかなイベント", good:false, say:[
        {sp:"fukumori", t:"……賑やかさは嫌いじゃないけれど、今日の私は、声の届く場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。唯が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"fukumori", t:"桜の季節は、始まりの季節ですね。……新しい一歩を踏み出す人の、背中を押したいです"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"fukumori", t:"夏の夕方の穏やかさは、安心できる場所の匂いがします。……先生とだと、落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"fukumori", t:"紅葉の色は、円熟の色ですね。……歳を重ねることは、穏やかさの深さでもあります"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"fukumori", t:"雪と温泉。……心と体の両方を温める組み合わせですね。先生も、たまには休んでくださいね"},
      ]},
    }, dateOutro:[
      {sp:"fukumori", t:"今日の時間、私の心にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、唯の歩みは穏やかで、温かかった。"},
    ], ev2:[
      {ep:"fukumori-ev2"},
      {sp:"narr", t:"講座後の静かな教室。唯の資料整理の手際は、受講生一人一人への目配りそのものだった。"},
      {sp:"fukumori", t:"私が護身を続ける理由は、声を出せなかった頃の自分に、届けたいからなんです。……あの頃の私に、この講座を"},
      {sp:"fukumori", t:"先生の戦いも、誰かに届いています。……いつか、その話を聞かせてください"},
    ], confessOk:[
      {sp:"fukumori", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。穏やかで深い始まりにしましょう"},
      {sp:"narr", t:"幸田唯と、気持ちが通じ合った。声と境界線を教える人との、穏やかな始まりだった。"},
    ], confessNg:[
      {sp:"fukumori", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……心が澄んだら、また来てください"},
    ]},

  hashikawa: {title:"橋本 光代", flirt:[
      [{sp:"hashikawa", t:"護身と福祉は、切り離せないんです。……守る力は、支える力と地続きなんですよ"}],
      [{sp:"hashikawa", t:"サバイバーの方の『その後』に寄り添うのが、私の仕事の中心です。……先生の道場にも、その空気があります"}],
      [{sp:"hashikawa", t:"強い人ほど、弱さの話ができるんです。……先生は、その両方を持っている方ですね"}],
      [{sp:"narr", t:"光代に、相談の場で使える上質なハーブティーのセットを贈った。寄り添う仕事の人への、温かい贈り物だ。"},
       {sp:"hashikawa", t:"わ、相談の場にぴったりの贈り物ですね。……私の仕事、ちゃんと見ていてくれたんですね"}],
    ], ev1:[
      {ep:"hashikawa-ev1"},
      {sp:"narr", t:"地域センターの講座。光代の語りかけは、受講生の心の奥に静かに届いていた。"},
      {sp:"hashikawa", t:"護身の講座で一番大事なのは、技の前の『安心』なんです。……安心できる場所があって、初めて学べるんですよ"},
      {sp:"hashikawa", t:"先生の道場は、その安心のある場所です。……だから、学びに来ているんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、光代を休日の外出に誘った。講座の場ではない彼女と会うのは、初めてだった。"},
      {sp:"hashikawa", t:"私を誘ってくださるんですか。……ふふ、支援者の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"福祉施設の庭を穏やかに歩く", good:true, say:[
        {sp:"hashikawa", t:"庭の緑は、人の心を静かにほぐすんです。……先生と歩くと、その穏やかさが深くなります"},
        {sp:"narr", t:"庭の穏やかさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"競技場での賑やかな観戦", good:false, say:[
        {sp:"hashikawa", t:"……熱気は嫌いじゃないけれど、今日の私は、穏やかな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。光代が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"hashikawa", t:"桜の季節は、新しい一歩の季節ですね。……踏み出す人の背中を、そっと押したいです"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"hashikawa", t:"夏の夕方の穏やかさは、安心できる場所の匂いがします。……先生とだと、落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"hashikawa", t:"紅葉の色は、円熟の色ですね。……歳を重ねることは、寄り添う力の深さでもあります"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"hashikawa", t:"雪と温泉。……支える側の人間にも、温まる日は必要ですね。先生も、同じですよ"},
      ]},
    }, dateOutro:[
      {sp:"hashikawa", t:"今日の時間、支援者の私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、光代の歩みは穏やかで、温かかった。"},
    ], ev2:[
      {ep:"hashikawa-ev2"},
      {sp:"narr", t:"相談室のような静かな部屋。光代の話を聞く姿勢は、護身の型と同じくらい完成されていた。"},
      {sp:"hashikawa", t:"私がこの仕事を続ける理由は、『その後の人生』を取り戻す手伝いがしたいからなんです。……戦いは、その一部なんですよ"},
      {sp:"hashikawa", t:"先生の戦いの『その後』の話も、いつか聞かせてください"},
    ], confessOk:[
      {sp:"hashikawa", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。穏やかで深い始まりにしましょう"},
      {sp:"narr", t:"橋本光代と、気持ちが通じ合った。支える力を持つ人との、穏やかな始まりだった。"},
    ], confessNg:[
      {sp:"hashikawa", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……心が澄んだら、また来てください"},
    ]},
  kyogoku: {title:"京師 麗華", flirt:[
      [{sp:"kyogoku", t:"犯罪は、起きる前に兆しを見せるんです。……先生の『読み』は、私の分析と通じるものがあります"}],
      [{sp:"kyogoku", t:"生活防犯は、地味で地道な仕事です。……でも、先生の戦いと同じで、続けることが力なんです"}],
      [{sp:"kyogoku", t:"アナリストの目は、嘘を見抜く目でもあります。……先生の目も、同じ種類ですね"}],
      [{sp:"narr", t:"麗華に、防犯の専門書の新刊を贈った。分析者の彼女への、的確な贈り物だ。"},
       {sp:"kyogoku", t:"……この本、探していたんです。私の仕事、ちゃんと見ていてくれたんですね。ありがとう"}],
    ], ev1:[
      {ep:"kyogoku-ev1"},
      {sp:"narr", t:"防犯セミナーの講演。麗華の分析は、日常の風景の見方を静かに変える力があった。"},
      {sp:"kyogoku", t:"犯罪予知は、未来を当てる仕事じゃないんです。……兆しに気づく人を、増やす仕事なんです"},
      {sp:"kyogoku", t:"先生の読みも、兆しの読みですね。……だから、学びに来ているんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、麗華を休日の外出に誘った。講演の場ではない彼女と会うのは、初めてだった。"},
      {sp:"kyogoku", t:"私を誘ってくださるの。……ふふ、アナリストの休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"書店で防犯の棚を一緒に見る", good:true, say:[
        {sp:"kyogoku", t:"この棚の並び、分析の癖が出ていて面白いんです。……先生とだと、本の話が尽きませんね"},
        {sp:"narr", t:"書店の静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"人混みの多い繁華街", good:false, say:[
        {sp:"kyogoku", t:"……人混みは分析の対象としては面白いけれど、今日の私は、静かな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。麗華が小さく「ありがとう」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"kyogoku", t:"桜の季節は、人の流れが変わる季節です。……分析者の目にも、美しい季節ですね"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"kyogoku", t:"夏の夕方は、街の兆しが一番読みやすい時間です。……先生とだと、分析を忘れて楽しめます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"kyogoku", t:"紅葉の色は、円熟の色ですね。……分析の目も、歳を重ねて深くなるものです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"kyogoku", t:"雪の日は、街の音が消えて兆しが読みやすくなります。……先生と見る雪は、仕事を忘れられますね"},
      ]},
    }, dateOutro:[
      {sp:"kyogoku", t:"今日の時間、アナリストの私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、麗華の歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"kyogoku-ev2"},
      {sp:"narr", t:"夕方の街。防犯パトロールを見守る麗華の目は、街の日常を静かに守っていた。"},
      {sp:"kyogoku", t:"私が分析を続ける理由は、事件の数を減らすためなんです。……起きてからでは、遅いんですよ"},
      {sp:"kyogoku", t:"先生の戦いも、起きる前を読む戦いですね。……いつか、その話を聞かせてください"},
    ], confessOk:[
      {sp:"kyogoku", t:"……私に、その言葉を。……分析者の目で見ても、あなたの目に嘘はありませんね。静かで深い始まりにしましょう"},
      {sp:"narr", t:"京師麗華と、気持ちが通じ合った。兆しを読む者同士の、静かな始まりだった。"},
    ], confessNg:[
      {sp:"kyogoku", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……心が澄んだら、また来てください"},
    ]},
  shida: {title:"志村 智香", flirt:[
      [{sp:"shida", t:"『倒さず守る』が、私の護身の全部なんです。……先生の戦いにも、その心がありますよね"}],
      [{sp:"shida", t:"ご近所サークルの稽古は、お茶とお喋り半分なんです。……それでも、続くことが一番の護身なんですよ"}],
      [{sp:"shida", t:"古武術の型を、今の生活に翻訳するのが私の仕事です。……先生の翻訳の深さ、学ばせてください"}],
      [{sp:"narr", t:"智香に、サークルの稽古で使える上質なタオルのセットを贈った。ご近所サークルの先生への、温かい贈り物だ。"},
       {sp:"shida", t:"わ、サークルのみんなで使えるやつですね。……私の仕事、ちゃんと見ていてくれたんですね"}],
    ], ev1:[
      {ep:"shida-ev1"},
      {sp:"narr", t:"公民館。智香の指導は、古武術の型を日常の言葉に翻訳する、見事なものだった。"},
      {sp:"shida", t:"護身は、特別な人のものじゃないんです。……買い物の帰り道、洗濯物を干す日常の中にあるんですよ"},
      {sp:"shida", t:"先生の戦いは、その日常の先にある本物ですね。……だから、学びに来ているんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、智香を休日の外出に誘った。公民館の外の彼女と会うのは、初めてだった。"},
      {sp:"shida", t:"私を誘ってくださるんですか。……ふふ、ご近所サークルの先生の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"商店街を一緒に散歩", good:true, say:[
        {sp:"shida", t:"この商店街、私のサークルの皆さんの生活圏なんです。……先生と歩くと、日常の景色が新鮮に見えます"},
        {sp:"narr", t:"商店街の温かさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"高級ホテルのラウンジ", good:false, say:[
        {sp:"shida", t:"……素敵な場所だけど、今日の私は、いつもの日常の空気がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りはいつもの通りを選んだ。智香が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"shida", t:"桜の季節は、サークルに新しい人が増える季節です。……始まりの色ですね"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"shida", t:"夏の夕方は、稽古の後のお茶の時間みたいです。……先生とだと、落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"shida", t:"紅葉の色は、円熟の色ですね。……日常を重ねることも、円熟なんです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"shida", t:"雪と温泉。……ご近所の皆さんにも勧めたい組み合わせです。先生も、たまには休んでくださいね"},
      ]},
    }, dateOutro:[
      {sp:"shida", t:"今日の時間、私の日常にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、智香の歩みは穏やかで、温かかった。"},
    ], ev2:[
      {ep:"shida-ev2"},
      {sp:"narr", t:"公民館の夕方。智香の『倒さず守る』型は、日常の動きの中に溶け込む、完成された翻訳だった。"},
      {sp:"shida", t:"私が翻訳を続ける理由は、型を日常に届けるためなんです。……届かなければ、型は博物館のものになってしまいます"},
      {sp:"shida", t:"先生の型は、届いています。……いつか、その秘訣を聞かせてください"},
    ], confessOk:[
      {sp:"shida", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。穏やかで深い始まりにしましょう"},
      {sp:"narr", t:"志村智香と、気持ちが通じ合った。日常に型を届ける人との、穏やかな始まりだった。"},
    ], confessNg:[
      {sp:"shida", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……心が澄んだら、また来てください"},
    ]},
  fujikawa: {title:"藤本 司沙", flirt:[
      [{sp:"fujikawa", t:"リングの上では全部本気です。……『本当に強い芸能枠』って呼ばれる理由、先生には分かりますよね"}],
      [{sp:"fujikawa", t:"置き引きの実体験から、護身の企画を始めたんです。……笑いと本気は、両立するんですよ"}],
      [{sp:"fujikawa", t:"プロレスの受けの美学と、先生の受けの深さ。……根は同じだと思います"}],
      [{sp:"narr", t:"司沙に、リングコスチュームの手入れ用品を贈った。本当に強い芸能枠への、実用的な贈り物だ。"},
       {sp:"fujikawa", t:"わ、コスチュームの手入れ用。……分かっている人の贈り物ですね。ありがとう、大事に使います"}],
    ], ev1:[
      {ep:"fujikawa-ev1"},
      {sp:"narr", t:"リング上。司沙のポーズには、芸能の華と本物の強さが同居していた。"},
      {sp:"fujikawa", t:"プロレスは『魅せる戦い』です。……でも、魅せるためには本物の強さが要る。そこは、先生の戦いと同じなんです"},
      {sp:"fujikawa", t:"だから、学びに来ているんです。……本物の側の話を"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、司沙を休日の外出に誘った。リングの外の彼女と会うのは、初めてだった。"},
      {sp:"fujikawa", t:"私を誘ってくださるんですか。……ふふ、レスラーの休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"プロレス会場のロビーでファンと交流", good:true, say:[
        {sp:"fujikawa", t:"ファンの皆さんの声援、私の燃料なんです。……先生と一緒にいると、声援の意味が深くなります"},
        {sp:"narr", t:"会場の熱気の中で、司沙の笑顔が弾けた。"},
      ]},
      {label:"静かな美術館", good:false, say:[
        {sp:"fujikawa", t:"……静かなのは嫌いじゃないけれど、今日の私は、もう少し熱気のある場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは明るい通りを選んだ。司沙が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"fujikawa", t:"桜の季節は、興行の始まりの季節です。……先生との時間も、始まりの色ですね"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"fujikawa", t:"夏の夕方は、興行の開場前の空気みたいです。……先生とだと、落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"fujikawa", t:"紅葉の色は、円熟の色ですね。……魅せる戦いも、歳を重ねて深くなるものです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"fujikawa", t:"雪と温泉。……レスラーの体にも最高の組み合わせです。先生も、たまには休んでくださいね"},
      ]},
    }, dateOutro:[
      {sp:"fujikawa", t:"今日の時間、レスラーの私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、司沙の歩みは軽く、明るかった。"},
    ], ev2:[
      {ep:"fujikawa-ev2"},
      {sp:"narr", t:"控室。試合前の司沙の集中は、芸能の顔を脱ぎ捨てた、本物の戦士の顔だった。"},
      {sp:"fujikawa", t:"私がリングを続ける理由は、魅せることと守ることを、同じ体で証明するためなんです"},
      {sp:"fujikawa", t:"先生の証明の話も、いつか聞かせてください。……リングの外の話として"},
    ], confessOk:[
      {sp:"fujikawa", t:"……先生。それ、本気で言ってます？ ……私、魅せる顔しか見せてないと思ってました。……先生の隣なら、素の私でいられます"},
      {sp:"narr", t:"藤本司沙と、気持ちが通じ合った。本当に強い芸能枠との、熱く静かな始まりだった。"},
    ], confessNg:[
      {sp:"fujikawa", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},
  azumi: {title:"阿知波 絹乃", flirt:[
      [{sp:"azumi", t:"護身具は、持つ人の不安に寄り添う道具なんです。……インドア派の私でも、選べる形を増やしたいんです"}],
      [{sp:"azumi", t:"被害の経験が、私の出発点です。……暗い話に聞こえますけど、私にとっては『始まり』の話なんです"}],
      [{sp:"azumi", t:"先生の道場の空気、外に出るのが怖かった頃の私に、届けたかった空気です"}],
      [{sp:"narr", t:"絹乃に、ワークショップで使える上質な文具のセットを贈った。インドア派の講師への、気が利いた贈り物だ。"},
       {sp:"azumi", t:"わ、資料作りにぴったりのセットですね。……私の仕事、ちゃんと見ていてくれたんですね"}],
    ], ev1:[
      {ep:"azumi-ev1"},
      {sp:"narr", t:"護身具ワークショップ。絹乃の説明は、道具の使い方と心の持ち方を同じ重さで伝えていた。"},
      {sp:"azumi", t:"護身具は、魔法の道具じゃないんです。……でも、『持っている』という安心が、日常の歩き方を変えるんです"},
      {sp:"azumi", t:"先生の強さも、誰かの歩き方を変えていると思います。……だから、学びに来ているんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、絹乃を休日の外出に誘った。ワークショップの外の彼女と会うのは、初めてだった。"},
      {sp:"azumi", t:"私を誘ってくださるんですか。……ふふ、インドア派の外出ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"静かなカフェで本を傍らに話す", good:true, say:[
        {sp:"azumi", t:"静かなカフェと本と、安心して話せる相手。……私の好きな時間の全部が、ここにあります"},
        {sp:"narr", t:"カフェの静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"屋外の賑やかな催し", good:false, say:[
        {sp:"azumi", t:"……賑やかさは嫌いじゃないけれど、今日の私は、静かな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。絹乃が小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"azumi", t:"桜の季節は、始まりの季節ですね。……外に出る勇気の話を、私も誰かに届けたいです"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"azumi", t:"夏の夕方の静けさは、部屋の中の安心に似ています。……先生とだと、外も安心できます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"azumi", t:"紅葉の色は、円熟の色ですね。……経験を重ねることは、深さになるんですね"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"azumi", t:"雪と温泉。……心と体の両方を温める組み合わせですね。先生も、たまには休んでくださいね"},
      ]},
    }, dateOutro:[
      {sp:"azumi", t:"今日の時間、インドア派の私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、絹乃の歩みは穏やかで、温かかった。"},
    ], ev2:[
      {ep:"azumi-ev2"},
      {sp:"narr", t:"ワークショップ会場。参加者の質問に答える絹乃の声は、経験者だけが持つ確かさだった。"},
      {sp:"azumi", t:"私がワークショップを続ける理由は、怖かった頃の自分に届けるためなんです。……あの頃の私に、この道具と知識を"},
      {sp:"azumi", t:"先生の戦いも、誰かの『あの頃』に届いています。……いつか、その話を聞かせてください"},
    ], confessOk:[
      {sp:"azumi", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。穏やかで深い始まりにしましょう"},
      {sp:"narr", t:"阿知波絹乃と、気持ちが通じ合った。経験を力に変えた人との、穏やかな始まりだった。"},
    ], confessNg:[
      {sp:"azumi", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……心が澄んだら、また来てください"},
    ]},
  berk: {title:"ブルク・アイドゥン", flirt:[
      [{sp:"berk", t:"詠春拳は、至近の間合いの武術です。……先生の至近の読み、私の国の言葉でも語り継ぎたいんです"}],
      [{sp:"berk", t:"二つの国の言葉で教えるのは、二つの文化の橋渡しです。……先生の戦いも、世代の橋渡しですね"}],
      [{sp:"berk", t:"女性が創始したという伝承が、詠春拳にはあります。……その物語の重さを、教える側として感じます"}],
      [{sp:"narr", t:"ブルクに、トルコと日本の茶器の小さなセットを贈った。二つの文化の橋渡しをする人への、温かい贈り物だ。"},
       {sp:"berk", t:"わ、二つの国のお茶のセット。……私の生き方そのものの贈り物ですね。ありがとう、大事に使います"}],
    ], ev1:[
      {ep:"berk-ev1"},
      {sp:"narr", t:"道場。ブルクの木人樁相手の稽古は、至近の間合いの精密さを見せていた。"},
      {sp:"berk", t:"詠春拳は、力ではなく線の武術です。……中心線を守ることは、自分を守ることなんです"},
      {sp:"berk", t:"先生の戦いも、線の読みですね。……だから、学びに来ているんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、ブルクを休日の外出に誘った。道場の外の彼女と会うのは、初めてだった。"},
      {sp:"berk", t:"私を誘ってくださるの。……ふふ、二つの国の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"トルコ風カフェでチャイを楽しむ", good:true, say:[
        {sp:"berk", t:"チャイの香り、私の故郷の空気です。……先生と分け合うと、日本の空気と混ざって、新しい味がします"},
        {sp:"narr", t:"カフェの温かさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"大音量のライブ会場", good:false, say:[
        {sp:"berk", t:"……熱気は嫌いじゃないけれど、今日の私は、会話のできる場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。ブルクが小さく「ありがとう」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"berk", t:"桜は、私の国でも愛される花です。……二つの国の春を、先生と見られてよかった"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"berk", t:"夏の夕方は、私の国の夕方の祈りの時間に似ています。……静かで、穏やかですね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"berk", t:"紅葉の色は、円熟の色ですね。……二つの文化を知ることも、円熟の一つだと思います"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"berk", t:"雪と温泉。日本の冬の温かさですね。……先生の体にも、きっと良いですよ"},
      ]},
    }, dateOutro:[
      {sp:"berk", t:"今日の時間、二つの国のどちらの言葉でも、大事な時間でした。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、ブルクの歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"berk-ev2"},
      {sp:"narr", t:"道場。ブルクの詠春拳の型は、中心線の美しさそのものだった。"},
      {sp:"berk", t:"私が詠春拳を続ける理由は、線を守る生き方を伝えるためなんです。……力に頼らない強さを、次の世代に"},
      {sp:"berk", t:"先生の線の話も、いつか聞かせてください。……二つの国の言葉で、語り継ぎます"},
    ], confessOk:[
      {sp:"berk", t:"……私に、その言葉を。……あなたの目には、嘘がありませんね。静かで深い始まりにしましょう"},
      {sp:"narr", t:"ブルク・アイドゥンと、気持ちが通じ合った。二つの文化の橋渡しをする人との、静かな始まりだった。"},
    ], confessNg:[
      {sp:"berk", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……心が澄んだら、また来てください"},
    ]},
  eva: {title:"イヴ・タワー", flirt:[
      [{sp:"eva", t:"女性護身プログラムで一番大事なのは、体の使い方の『順番』なんです。……先生の順番の付け方、学ばせてください"}],
      [{sp:"eva", t:"元プロレスラーの私が言うのもなんですが、柔術の護身は『逃げる技術』の完成形だと思います"}],
      [{sp:"eva", t:"長く戦う人の体の使い方は、プログラムの宝なんです。……先生の動き、全部記録したいくらいです"}],
      [{sp:"narr", t:"イヴに、柔術着の手入れ用品のセットを贈った。プログラム主任講師への、実用的な贈り物だ。"},
       {sp:"eva", t:"わ、現場で一番使うやつですね。……私の仕事、ちゃんと見ていてくれたんですね"}],
    ], ev1:[
      {ep:"eva-ev1"},
      {sp:"narr", t:"柔術道場。イヴの基本の動きの指導は、順番の大切さを体で教えるものだった。"},
      {sp:"eva", t:"護身は、勝つ技術じゃないんです。……無事に帰る技術なんです。その順番を間違えると、全部が崩れるんですよ"},
      {sp:"eva", t:"先生の戦いは、勝つ側の完成形ですね。……両方の完成形が揃うと、護身は強くなります"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、イヴを休日の外出に誘った。道場の外の彼女と会うのは、初めてだった。"},
      {sp:"eva", t:"私を誘ってくださるんですか。……ふふ、主任講師の休日ですね。どこへ連れて行ってくれますか？"},
    ], dateSpots:[
      {label:"明るいカフェでプログラムの話", good:true, say:[
        {sp:"eva", t:"プログラムの話、先生とだと深いところまで行けるんです。……戦う側と守る側、両方の目があるからですね"},
        {sp:"narr", t:"カフェの明るさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"静かな寺院で座禅体験", good:false, say:[
        {sp:"eva", t:"……静かなのは嫌いじゃないけれど、今日の私は、もう少し話せる場所がよかったみたい。……でも、誘ってくれた気持ちは嬉しいです"},
        {sp:"narr", t:"帰りは明るい通りを選んだ。イヴが小さく「ありがとうございます」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"eva", t:"桜の季節は、プログラムの新しい期の始まりです。……始まりの色ですね"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"eva", t:"夏の夕方は、練習後の道場みたいな匂いがします。……先生とだと、落ち着きますね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"eva", t:"紅葉の色は、円熟の色ですね。……体の使い方も、歳を重ねて深くなるものです"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"eva", t:"雪と温泉。……無事に帰る技術の最後は、休む技術ですね。先生も、たまには休んでください"},
      ]},
    }, dateOutro:[
      {sp:"eva", t:"今日の時間、主任講師の私にも静かに残りました。……また誘ってくださいね"},
      {sp:"narr", t:"帰り道、イヴの歩みは穏やかで、明るかった。"},
    ], ev2:[
      {ep:"eva-ev2"},
      {sp:"narr", t:"女性クラス。イヴの優しい声かけは、受講生の体の緊張を静かにほぐしていた。"},
      {sp:"eva", t:"私がプログラムを続ける理由は、『無事に帰れた』という報告のためなんです。……その一報が、私の全ての燃料です"},
      {sp:"eva", t:"先生の燃料の話も、いつか聞かせてください。……戦う側の完成形の話として"},
    ], confessOk:[
      {sp:"eva", t:"……先生。それ、本気ですか。……守る側の私にも、こういう始まりがあるんですね。……大人の始まりにしましょう"},
      {sp:"narr", t:"イヴ・タワーと、気持ちが通じ合った。無事に帰る技術を教える人との、穏やかで深い始まりだった。"},
    ], confessNg:[
      {sp:"eva", t:"……ごめんなさい。今の先生には、まだ戦いの方が大事みたい。……格が澄んだら、また来てください"},
    ]},
});
