// 第5章（師範期 50〜59歳）シナリオデータと章ロジック（第169節・v2.35）
// step の書式は story-ch1.js 〜 story-ch4.js と共通。追加ステップ:
// {ch5skip:true} … その年の残りを年次スキップ精算して翌年へ進む（代表シーズン方式・第2〜4章と同じ）
// {endChapter5:true} … 第5章の終了画面へ（現役続行）
// {endChapter5retire:true} … 引退を選んだ場合の早期エンディング画面へ（第5章版）
// 師範期の体の変化（設計書1.6）:
// ・戦闘時の体力上限はピーク比80%（game.js の startBattle で章補正。第4章と同じ率）
// ・ケア・休養の回復量は第4章よりさらに低下、試合後の疲労増（game.js で第5章分を上乗せ）
// ・代わりに読み・指導力・名声の効きは最大級。セミナー集客補正は全章最高（game.js）
// 第5章の柱: 間宮健一ラインの決着（第4章から持ち越し）／源田巌の世代との別れ／
// 小日向葵（弟子世代・第2の軸）の入門と成長／イングリッド・ラーセン（同世代最後のライバル）／
// 梅津久（源田の旧友・最後の稽古相手）／裏ルート第5章フック（uraTopReady・CH5_URA_TOP_EVENT は game.js の pickCh5Event が優先発火）
"use strict";

// ---------- 第5章への遷移 ----------
function startChapter5(){
ensureStateCompat();
S.chapter = 5;
S.chapter5Clear = false;
S.flags.retiredEnding = false;
S.absWeek = 1489; // 50歳・第1週
S.age = 50;
// 章区切りで通常の部位ダメージは回復するが、古傷は残る（第3〜4章と同じ流儀）
const newly = crystallizeOldWounds();
S.dmg = {arm:0, leg:0, core:0, head:0};
applyOldWoundFloor();
if (newly.length) S.flags.ch5IntroOldWound = newly.join("・");
saveGame(false);
startSceneById("ch5_intro");
}
function chapter5EndScreen(){
UI.screen = "end"; S.chapter5Clear = true; S.chapter = 5; hud();
const r = S.record;
const ow = oldWounds(); const owNames = {arm:"腕", leg:"脚", core:"体幹", head:"頭"};
const owList = Object.keys(ow).filter(p => ow[p] > 0).map(p => owNames[p]).join("・");
$("main").innerHTML = '<div class="endcard"><h2>第5章 師範期 ―完―（現役続行）</h2>' +
'<div class="stext">記録：試合 ' + r.matches + "戦 " + r.wins + "勝（最高" + (r.bestWinStreak || 0) + "連勝）／ 反則 " + r.fouls + "回 ／ 暗器 " + (r.anki || 0) + "回 ／ バイト " + r.works + "回 ／ セミナー " + r.seminars + "回 ／ 論争 " + r.debateWins + "勝 ／ 大会優勝 " + r.cups + "回 ／ 天下一武道会 優勝" + (r.tenkaTitles || 0) + "回・出場" + (r.tenkaIn || 0) + "回" + lifeRecordText() + (typeof uraRecordText === "function" ? uraRecordText() : "") + "</div>" +
'<div class="stext">名声 ' + fameTotal() + "（" + fameRank() + "）／ 清名" + S.sei + "・悪名" + S.aku + " ／ 道場生 " + S.students.length + "人 ／ " + (mainStyle()? mainStyle().name: "") + " Lv" + styleLv(S.mainStyle) + " ／ 純粋度 " + purity() + "%" + (S.partner? " ／ 想い人：" + CAST_BY_ID[S.partner].name: "") + (owList? " ／ 古傷：" + owList: "") + "</div>" +
'<div class="stext">晩年（60〜69歳）。新しい大きな敵は、もう現れない。育てた人々が支え、挑む側に回る10年が始まる。最後の弟子の入門と、70歳の挑戦への助走が待っている。</div>' +
'<button class="btn next" data-auto="to-title">タイトルへ戻る</button></div>';
saveGame(false);
$("main").querySelector("[data-auto='to-title']").addEventListener("click", renderTitle);
}
function chapter5RetireScreen(){
UI.screen = "end"; S.flags.retiredEnding = true; S.chapter = 5; hud();
const r = S.record;
const color = S.sei > S.aku + 5? "清名に彩られた": S.aku > S.sei + 5? "悪名と共に語られる": "清濁を併せ呑んだ";
$("main").innerHTML = '<div class="endcard"><h2>早期エンディング ― 引退（' + S.age + '歳）</h2>' +
'<div class="stext">' + color + '現役生活に、ここで幕を下ろした。記録：試合 ' + r.matches + "戦 " + r.wins + "勝 ／ 大会優勝 " + r.cups + "回 ／ 天下一武道会 優勝" + (r.tenkaTitles || 0) + "回・出場" + (r.tenkaIn || 0) + "回 ／ 反則 " + r.fouls + "回 ／ 暗器 " + (r.anki || 0) + "回 ／ バイト " + r.works + "回" + lifeRecordText() + (typeof uraRecordText === "function" ? uraRecordText() : "") + "。</div>" +
'<div class="stext">名声 ' + fameTotal() + "（" + fameRank() + "）／ 清名" + S.sei + "・悪名" + S.aku + " ／ 道場生 " + S.students.length + "人 ／ " + (mainStyle()? mainStyle().name: "") + " Lv" + styleLv(S.mainStyle) + " ／ 純粋度 " + purity() + "%" + (S.partner? " ／ 共に歩む人：" + CAST_BY_ID[S.partner].name: "") + "</div>" +
'<div class="stext">師範期の10年は、戦うことと教えることと見送ることが、同時に進んだ歳月だった。間宮との長い競い合いには決着がつき、源田の世代を見送り、新しい弟子が育った。引退は終わりではない。道場は残り、生徒たちはそれぞれの道を歩み続ける。' + (S.partner? CAST_BY_ID[S.partner].name + "と共に過ごす穏やかな日々と、時折顔を出す道場の笑い声。": "時折道場に顔を出し、若い世代の背中を押す日々。") + 'CLASHでは今も、時々あなたの名前が「師範期の達人」として語られている。</div>' +
famousScenesHtml() +
'<button class="btn next" data-auto="to-title">タイトルへ戻る</button></div>';
saveGame(false);
$("main").querySelector("[data-auto='to-title']").addEventListener("click", renderTitle);
}

// ---------- 年次スキップ精算（代表シーズン方式。第5章はケア費と後進育成費がさらに重い） ----------
function __ch5Skip(){
const months = 7;
const ow = oldWounds();
const owCount = Object.keys(ow).filter(p => ow[p] > 0).length;
const tuitionIn = S.students.length * 10000 * months;
const gear = S.students.length * 2500 * months; // 生徒の用具代
const expedition = S.students.length * 3500 * months; // 弟子の遠征・育成費（第5章で増額）
const equip = 50000 * months; // 道場の設備投資・維持
const careCost = (40000 + owCount * 10000) * months; // 医療・ケア費（第5章。50代の体はケアが前提）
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
// 50代の体：重い部位ダメージは古傷として残り、通常のダメージは経過で回復する
const newly = crystallizeOldWounds();
S.dmg = {arm:0, leg:0, core:0, head:0};
applyOldWoundFloor();
if ((S.flags.dopeSuspect || 0) > 0) S.flags.dopeSuspect = Math.max(0, S.flags.dopeSuspect - 1);
S.absWeek += 29; // 残り28週を飛ばし、翌年の第1週に着地する
S.age = 19 + Math.floor((S.absWeek - 1) / 48);
saveGame(false);
const sum = [
{sp:"narr", t:"――季節は巡り、" + S.age + "歳の年が明けた。"},
{sp:"narr", t:"月謝収入 +" + tuitionIn.toLocaleString() + "円 ／ 家賃・道場賃料・生活費・用具代・遠征費・設備・ケア費 -" + bills.toLocaleString() + "円 ／ 差し引き " + (net >= 0? "+": "") + net.toLocaleString() + "円。師範期の道場は、若い世代への投資と、自分の体への投資の両方が要る。それでも、回り続けている。"},
{sp:"narr", t:"稽古と指導の日々の中で、" + "{style}" + "の理解も静かに深まっていった。"},
{week:true},
];
if (newly.length) sum.splice(2, 0, {sp:"narr", t:"（" + newly.join("・") + "のダメージが、古傷として体に残った。50代の体は、誤魔化しが利かない）"});
for (const n of notes) sum.splice(2, 0, {sp:"narr", t:n});
startScene(sum);
}

// ---------- 第5章の固定ビート（absWeek） ----------
// 50歳=1489週開始。各年は前半20週を実プレイし、年次スキップ（開始+19週）で残り28週を精算する
const BEATS_CH5 = [
{week:1492, id:"ch5_ingrid"}, {week:1495, id:"ch5_kohinata"}, {week:1498, id:"ch5_umezu"},
{week:1501, id:"ch5_mamiya_pact"}, {week:1504, id:"ch5_body1"}, {week:1508, id:"ch5_yearskip"},
{week:1537, id:"birthday"}, {week:1540, id:"ch5_meet_a"}, {week:1543, id:"ch5_war_m8"},
{week:1546, id:"ch5_genda_visit"}, {week:1549, id:"ch5_meet_b"}, {week:1556, id:"ch5_yearskip"},
{week:1585, id:"birthday"}, {week:1588, id:"ch5_ingrid_deep"}, {week:1591, id:"ch5_meet_c"},
{week:1594, id:"ch5_war_m9"}, {week:1597, id:"ch5_kohinata_grow"}, {week:1604, id:"ch5_yearskip"},
{week:1633, id:"birthday"}, {week:1636, id:"ch5_meet_d"}, {week:1639, id:"ch5_saotome_challenge"},
{week:1642, id:"ch5_umezu_deep"}, {week:1645, id:"ch5_body2"}, {week:1652, id:"ch5_yearskip"},
{week:1681, id:"birthday"}, {week:1684, id:"ch5_meet_e"}, {week:1687, id:"ch5_war_m10"},
{week:1690, id:"ch5_media_doc2"}, {week:1693, id:"ch5_genda_letter"}, {week:1700, id:"ch5_yearskip"},
{week:1729, id:"birthday"}, {week:1732, id:"ch5_meet_f"}, {week:1735, id:"ch5_kohinata_match"},
{week:1738, id:"ch5_ingrid_bout"}, {week:1741, id:"ch5_body3"}, {week:1748, id:"ch5_yearskip"},
{week:1777, id:"birthday"}, {week:1780, id:"ch5_genda_farewell"}, {week:1783, id:"ch5_umezu_last"},
{week:1786, id:"ch5_mamiya_pre"}, {week:1789, id:"ch5_war_m11"}, {week:1796, id:"ch5_yearskip"},
{week:1825, id:"birthday"}, {week:1828, id:"ch5_kohinata_indep"}, {week:1831, id:"ch5_saotome_now2"},
{week:1834, id:"ch5_tier_late"}, {week:1837, id:"ch5_ono_table2"}, {week:1844, id:"ch5_yearskip"},
{week:1873, id:"birthday"}, {week:1876, id:"ch5_mamiya_final_prep"}, {week:1879, id:"ch5_checkup5"},
{week:1882, id:"ch5_disciples_fest"}, {week:1885, id:"ch5_media_last"}, {week:1892, id:"ch5_yearskip"},
{week:1921, id:"birthday"}, {week:1924, id:"ch5_final_intro"}, {week:1927, id:"ch5_final_check"},
{week:1930, id:"ch5_final_prep"}, {week:1933, id:"ch5_finale_1"},
];

const STORY_CH5 = {
// ===== 導入：師範期 =====
ch5_intro: {
title: "第5章 師範期 ― 50歳",
steps: [
{sp:"narr", t:"50歳になった。道場の看板は、地域を越えて知られるようになった。朝の稽古場で体を動かすと、回復の遅さは40代の比ではない。だが、若い生徒の動きの『次』が、以前にも増してよく見える。"},
{sp:"me", t:"（50代の戦いは、戦うことと、教えることと、見送ることが同時に進む。……師範期、か）"},
{sp:"narr", t:"そんな折、北欧のグラップリング界から一通の挑戦状めいた便りが届いた。キャッチレスリングの老練な使い手が、来日するという。"},
{sp:"narr", t:"さらに、護身を学びたいという若い入門希望者の噂と、師匠・源田巌の旧友が訪ねてくるという報せ。師範期の幕が、静かに上がろうとしていた。"},
{week:true},
],
},
ch5_yearskip: {
title: "季節は巡る",
steps: [
{sp:"narr", t:"大きな節目のない週が続いた。稽古、指導、体のケア、若い世代の育成、請求書。師範期の日々もまた、平らな時間の積み重ねでできている。"},
{ch5skip:true},
],
},

// ===== 50歳 =====
ch5_ingrid: {
title: "同世代の最後のライバル ― イングリッド・ラーセン",
steps: [
{sp:"narr", t:"イングリッド・ラーセンが来日した。52歳。キャッチレスリングの老練なグラップラーで、若い頃は世界を回って戦ってきた女傑だった。"},
{img:"ingrid"},
{fx:{meet:["ingrid"]}},
{sp:"ingrid", t:"噂の『看板』ね。……50を過ぎて、まだ極め合いのリングに立つ同世代がいるなんて。嬉しいわ"},
{sp:"ingrid", t:"若い者同士の戦いは、速さの競い合い。でも私たちの歳の戦いは違う。――『衰えと深み』の競い合いよ。まずは軽く、手合わせ願えるかしら"},
{battle:"ingrid_spar", win:[
{sp:"ingrid", t:"……ふふ。読みの深さは本物ね。でも、極めの速さは私も捨てていないわ"},
{fx:{sei:2, attention:2, affection:{ingrid:4}}},
], lose:[
{sp:"ingrid", t:"あら、今日は私の日だったみたいね。……でも、あなたの目。まだ全然、終わっていない目だわ"},
{fx:{attention:2, affection:{ingrid:3}}},
]},
{sp:"narr", t:"同世代のライバルとの出会いは、師範期の大きな軸になりそうだった。"},
{week:true},
],
},
ch5_kohinata: {
title: "弟子世代・第2の軸 ― 小日向葵",
steps: [
{sp:"narr", t:"道場の門を叩いたのは、19歳の小日向葵だった。クラヴマガを学んできた若者で、護身志望から選手を目指したいと、真っ直ぐな目で言った。"},
{img:"kohinata"},
{fx:{meet:["kohinata"]}},
{sp:"kohinata", t:"先生の戦い方、ずっと動画で見てきました。……私、守られる側じゃなくて、守れる側になりたいんです。選手として、戦えるように"},
{sp:"me", t:"（早乙女楓が入門した日のことを思い出す。世代は巡り、新しい軸が育ち始める）"},
{choice:[
{label:"門下に迎える", fx:{addStudent:{id:"kohinata", name:"小日向 葵", style:"護身志望", trust:60, skill:2, note:"護身志望から選手を目指す弟子世代・第2の軸"}, affection:{kohinata:6}, sei:1}, say:[
{sp:"kohinata", t:"ありがとうございます……！ 絶対に、強くなってみせます"},
{sp:"narr", t:"小日向葵が、道場の門下に加わった。"},
]},
{label:"まずは体験入門から", fx:{affection:{kohinata:3}}, say:[
{sp:"kohinata", t:"……分かりました。体験で、私の本気を見てください"},
{sp:"narr", t:"葵は深く頭を下げて帰っていった。その背中に、迷いはなかった。"},
]},
]},
{week:true},
],
},
ch5_umezu: {
title: "源田の旧友 ― 梅津久",
steps: [
{sp:"narr", t:"道場に、古い柔道着を抱えた老練な男が訪れた。梅津久、63歳。高専柔道の使い手で、源田巌の若い頃からの旧友だという。"},
{img:"umezu"},
{fx:{meet:["umezu"]}},
{sp:"umezu", t:"巌の弟子が、こんな立派な看板になるとはな。……あいつは昔から、人の見る目だけは確かだった"},
{sp:"umezu", t:"わしは寝技で鳴らした男でね。今は若手の面倒を見るのが楽しみだ。あんたの晩年の相談役くらいには、なれるかもしれん"},
{sp:"me", t:"（源田先生の若い頃を知る人。……この世代の言葉は、重い）"},
{fx:{affection:{umezu:4}, stat:{read:0.2}}},
{week:true},
],
},
ch5_mamiya_pact: {
title: "間宮との約束 ― 決着の10年",
steps: [
{sp:"narr", t:"間宮健一が、弟子数名を連れて道場を訪れた。65歳になったライバル師範は、40代の対抗戦の続きを宣言しに来た。"},
{img:"mamiya"},
{sp:"mamiya", t:"看板さん。約束どおり、50代の再戦だ。……ただし、今度は期限を決めよう。私もあんたも、60代の声が聞こえる歳だ"},
{sp:"mamiya", t:"この10年の終わりに、最後の師範対決をする。それまでに、弟子の競い合いも含めて全部決着をつける。――これが、最後の宣戦布告だ"},
{sp:"narr", t:"CLASHでは早くも話題になっていた。蒼木真也の投稿が、静かに本質を突いていた。"},
{sp:"aoki", t:"長く続いた喧嘩に期限がついた、か。……終わりの見えた戦いは、始まりより重い。両方とも、分かってて言ってる。だから面白い"},
{fx:{attention:3, affection:{mamiya:2}}},
{week:true},
],
},
ch5_body1: {
title: "50代の体との付き合い方",
steps: [
{sp:"narr", t:"白石遥の定期チェック。50代の体の現実が、数字で示された。"},
{img:"shiraishi"},
{sp:"shiraishi", t:"回復速度は、40代の頃より明確に落ちています。連戦は『回復を戦術に組み込む』段階から、『回復できない週は戦わない』段階へ。……それでも、読みと指導の数値は、今が一番高い。戦い方を変えれば、まだ戦えます"},
{choice:[
{label:"ケアを最優先にした週回しに切り替える", fx:{money:-50000, stat:{endure:0.3}, affection:{shiraishi:3}}, say:[{sp:"narr", t:"体の管理に投資した。師範期の戦いは、管理の戦いだった。"}]},
{label:"今までどおりの稽古量を維持する", fx:{expMain:5, fatigue:10}, say:[{sp:"narr", t:"稽古量は維持した。だが、疲労の抜けにくさが、その決断の代償を静かに示していた。"}]},
]},
{week:true},
],
},

// ===== 51歳 =====
ch5_meet_a: {
title: "演武の国際派たち",
steps: [
{sp:"narr", t:"国際演武交流会の会場で、他流派を学びに回る国際派の若手たちと本格的に対面した。"},
{img:"lina"},
{fx:{meet:["lina","iwasaki","tsukishima"]}},
{sp:"lina", t:"李衣那です。中国武術とテコンドーを行き来してます。……先生の『混ぜ方』、ずっと研究してるんです"},
{img:"iwasaki"},
{sp:"iwasaki", t:"植松歩。組手の元王者で、今はモデルの仕事もしてる。……50代で現役の先生と、一度本気で組みたいと思ってた"},
{img:"tsukishima"},
{sp:"tsukishima", t:"竹田李奈、アクション女優です。瓦割りの映像、見てくれました？ ……本物の型あっての演技、が私の売りなんです"},
{fx:{attention:2, affection:{lina:3, iwasaki:3, tsukishima:3}}},
{week:true},
],
},
ch5_war_m8: {
title: "間宮ライン（8）― 50代の交流戦",
steps: [
{sp:"narr", t:"間宮道場との交流戦。50代の対抗戦は、弟子たちの世代が主役になりつつあった。"},
{img:"mamiya"},
{sp:"mamiya", t:"看板さん、若い者同士で競わせよう。……私たちの決着は、まだ先だ"},
{battle:"mamiya_ace4", win:[
{sp:"mamiya", t:"……門下の育ちが違うな。だが、次は賭けありだ。覚悟しておけ"},
{fx:{sei:2, attention:2}},
], lose:[
{sp:"narr", t:"交流戦は間宮道場に軍配が上がった。若い世代の競い合いは、まだ始まったばかりだった。"},
{fx:{attention:2}},
]},
{week:true},
],
},
ch5_genda_visit: {
title: "源田巌の近況",
steps: [
{sp:"narr", t:"梅津久と連れ立って、源田巌の元を訪れた。90歳を越えた老師範は、静かな部屋で、穏やかに茶を飲んでいた。"},
{img:"umezu"},
{sp:"umezu", t:"巌、あんたの弟子が来たぞ。……相変わらず、目だけは現役だな"},
{sp:"narr", t:"源田はゆっくりと頷き、若い頃の稽古の話を、ぽつりぽつりと話した。その声は穏やかで、けれど、どこか遠かった。"},
{sp:"me", t:"（先生の世代が、静かに遠ざかっていく。……見送る側に回るというのは、こういうことなのか）"},
{fx:{affection:{umezu:3}, stat:{read:0.2}}},
{week:true},
],
},
ch5_meet_b: {
title: "発信するファイターたち",
steps: [
{sp:"narr", t:"格闘技メディアの特集取材で、発信力の強いファイターたちと顔を合わせた。"},
{img:"minase"},
{fx:{meet:["minase","luna","shizuku"]}},
{sp:"minase", t:"水瀬瑠奈です！ バラエティもリングも、全力で自分を売るのが私の戦い方。……先生の渋さ、逆に今バズると思いますよ"},
{img:"luna"},
{sp:"luna", t:"木村芽衣です。看板技は『ルナ・バレッジ』。海外のファンが増えてて……先生とのコラボ動画、撮りません？"},
{img:"shizuku"},
{sp:"shizuku", t:"杉山静香。柔術とMMAの黒帯をいくつか持ってます。……円熟同士の極め合いの話、今度じっくり聞かせてください"},
{fx:{attention:3, affection:{minase:3, luna:3, shizuku:3}}},
{week:true},
],
},

// ===== 52歳 =====
ch5_ingrid_deep: {
title: "極め合いの深み ― イングリッド",
steps: [
{sp:"narr", t:"イングリッドとの定期稽古が始まっていた。キャッチレスリングの極めの速さと、こちらの読みの深さ。円熟同士の稽古は、会話のようだった。"},
{img:"ingrid"},
{sp:"ingrid", t:"若い頃の私は、力で極めていた。今は違う。相手が『もう無理だ』と感じる一瞬前に、形が決まっている。……あなたも、同じでしょう？"},
{sp:"me", t:"（衰えが、技術を研ぎ澄ます。……この人との稽古は、師範期の宝だ）"},
{fx:{expMain:8, stat:{read:0.3}, affection:{ingrid:5}}},
{week:true},
],
},
ch5_meet_c: {
title: "新星と姉御と兄妹エース",
steps: [
{sp:"narr", t:"合同練習会の会場で、世代の違う実力者たちと本格対面した。"},
{img:"keira"},
{fx:{meet:["keira","nakahara","mishima"]}},
{sp:"keira", t:"ケイト・レン。人気は先行してるけど、中身で追いつくのが今の目標。……先生の試合、研究してます"},
{img:"nakahara"},
{sp:"nakahara", t:"高本菜月です。地方で柔術道場の看板やってます。VLOGも見てくれてます？ ……道場経営の話、今度教えてください"},
{img:"mishima"},
{sp:"mishima", t:"阿部歌乃です。兄と二人で柔道のエースって言われてます。……モデルの仕事もしてるんですよ、私"},
{fx:{attention:2, affection:{keira:3, nakahara:3, mishima:3}}},
{week:true},
],
},
ch5_war_m9: {
title: "間宮ライン（9）― 賭けあり代表戦・50代",
steps: [
{sp:"narr", t:"間宮からの正式な申し入れ。50代最初の、賭けあり代表戦だった。"},
{img:"mamiya"},
{sp:"mamiya", t:"掟は同じだ。勝てばあんたのもの、負ければ私のもの。……50代の競い合いは、若い頃より重いぞ"},
{sp:"narr", t:"CLASHでは蒼木真也が、この対抗戦の構図を評していた。"},
{sp:"aoki", t:"弟子の奪い合い、と人は言うけどね。本当の賭け物は弟子じゃない。『自分の教えが正しかった』という、師範同士の意地だ"},
{battle:"mamiya_elite2", win:[
{sp:"mamiya", t:"……見事だ。潔く約束は果たす。気に入った門下がいたら、連れていくがいい"},
{warWinM:true},
{fx:{sei:3, attention:3}},
], lose:[
{sp:"mamiya", t:"約束は約束だ。……行く者は止めない。それがこの勝負の重さだよ"},
{warLoseM:true},
{fx:{attention:2}},
]},
{week:true},
],
},
ch5_kohinata_grow: {
title: "葵の成長",
steps: [
{sp:"narr", t:"小日向葵の動きが、明らかに変わってきた。護身の型に、選手としての『攻め』が混ざり始めている。"},
{img:"kohinata"},
{sp:"kohinata", t:"先生、最近やっと分かりました。守るための動きと、勝つための動きは、根っこが同じなんですね"},
{sp:"me", t:"（早乙女楓のときと同じだ。弟子は、師の想像より速く育つ）"},
{fx:{studentTrust:4, affection:{kohinata:4}, stat:{teach:0.3}}},
{week:true},
],
},

// ===== 53歳 =====
ch5_meet_d: {
title: "表現者と広報の顔",
steps: [
{sp:"narr", t:"演武イベントの舞台裏で、表現の道を究める実力者たちと対面した。"},
{img:"aihara"},
{fx:{meet:["aihara","yukishiro","sakura"]}},
{sp:"aihara", t:"黒木麻衣です。師範のチャンネルで受け手をしてます。……先生の道場の空気、動画で見て憧れてました"},
{img:"yukishiro"},
{sp:"yukishiro", t:"結城唯。居合と剣術と杖術を、演武で表現しています。……先生の『静けさ』は、私の目指すところです"},
{img:"sakura"},
{sp:"sakura", t:"佐藤明里です。剣道の広報を任されてます。……先生みたいな『語れるベテラン』が、界隈には必要なんです"},
{fx:{attention:2, affection:{aihara:3, yukishiro:3, sakura:3}}},
{week:true},
],
},
ch5_saotome_challenge: {
title: "育った弟子の挑戦 ― 早乙女楓",
steps: [
{sp:"narr", t:"早乙女楓が、独立した道場の師範として、正式に組み手の申し入れをしてきた。育てた弟子が、挑む側に立つ日が来た。"},
{img:"saotome"},
{sp:"saotome", t:"師匠。……いえ、先生。今日は弟子としてではなく、一人の師範として、あなたの読みに挑ませてください"},
{battle:"saotome_test", win:[
{sp:"saotome", t:"……まだ、届かない。でも、背中は前より近く見えました"},
{fx:{sei:3, attention:3, affection:{saotome:4}}},
], lose:[
{sp:"saotome", t:"取った……！ 先生、世代は、ちゃんと巡っています"},
{sp:"narr", t:"弟子に追いつかれることは、師の敗北ではない。それは、教えたことの証明だった。"},
{fx:{sei:2, attention:3, affection:{saotome:4}}},
]},
{week:true},
],
},
ch5_umezu_deep: {
title: "最後の稽古相手 ― 梅津久",
steps: [
{sp:"narr", t:"梅津久との寝技の稽古。高専柔道の老練な抑え込みは、50代の体に静かに、しかし確実に効いた。"},
{img:"umezu"},
{sp:"umezu", t:"寝技は正直だ。年齢も名声も関係ない。……あんたの寝返りの速さ、巌の若い頃に似てきたな"},
{battle:"umezu_spar", win:[
{sp:"umezu", t:"……参った。若い、とは言わんが、深い。巌が見たら、笑うだろうな"},
{fx:{expMain:6, affection:{umezu:5}}},
], lose:[
{sp:"umezu", t:"まだまだ、老骨の寝技も捨てたもんじゃないだろう。……稽古は嘘をつかんよ"},
{fx:{expMain:4, affection:{umezu:4}}},
]},
{week:true},
],
},
ch5_body2: {
title: "連戦の代償",
steps: [
{sp:"narr", t:"対抗戦と稽古が重なった月。回復の遅さが、はっきりと数字に表れた。"},
{img:"shiraishi"},
{sp:"shiraishi", t:"言いましたよね。50代の連戦は、『回復できない週は戦わない』が原則です。……あなたの読みは今が一番深い。体は、その読みに賭けるための道具として、大事にしてください"},
{choice:[
{label:"回復週を固定で組み込む", fx:{money:-80000, stat:{endure:0.4}, affection:{shiraishi:3}}, say:[{sp:"narr", t:"回復を予定に組み込んだ。長く戦うための、師範期の設計だった。"}]},
{label:"弟子の指導に軸足を移す", fx:{stat:{teach:0.4}, studentTrust:4}, say:[{sp:"narr", t:"自分の戦いと、育てる戦いの配分を変えた。それもまた、師範期の答えだった。"}]},
]},
{week:true},
],
},

// ===== 54歳 =====
ch5_meet_e: {
title: "護身を教える先生たち",
steps: [
{sp:"narr", t:"護身術の講師会議で、教える側の重鎮たちと本格対面した。"},
{img:"morishita"},
{fx:{meet:["morishita","sawamura","uno"]}},
{sp:"morishita", t:"森山菜緒美です。暴力の構造を教える仕事をしています。……先生の『守る戦い』は、私たちの現場と地続きです"},
{img:"sawamura"},
{sp:"sawamura", t:"三沢織江。『簡単です』とは絶対に言わないのが、私の護身術です。……元王者でも、技は過信しません"},
{img:"uno"},
{sp:"uno", t:"宇部由記乃です。元は役人をしていました。持論は『逃げるが勝ち』。……先生の護衛の記録、教材にさせてもらっています"},
{fx:{sei:2, attention:2, affection:{morishita:3, sawamura:3, uno:3}}},
{week:true},
],
},
ch5_war_m10: {
title: "間宮ライン（10）― 佳境の前哨戦",
steps: [
{sp:"narr", t:"対抗戦は佳境に入った。間宮道場のNo.2が、決着の前の最後の壁として立った。"},
{img:"mamiya"},
{sp:"mamiya", t:"看板さん、うちの右腕を越えていけ。……その先で、私が待っている"},
{battle:"mamiya_elite", win:[
{sp:"mamiya", t:"……見事だ。あとは、私とあんただけだな"},
{fx:{sei:3, attention:3}},
], lose:[
{sp:"narr", t:"No.2の壁は厚かった。決着への道は、まだ一手間かかるようだった。"},
{fx:{attention:2}},
]},
{week:true},
],
},
ch5_media_doc2: {
title: "ドキュメンタリーの取材",
steps: [
{sp:"narr", t:"映像監督の東冬彦が、50代の現役を追うドキュメンタリーの取材に来た。霧島沙耶の記事も連動するという。"},
{img:"saijo"},
{fx:{meet:["saijo"]}},
{sp:"saijo", t:"達人の演武を撮り続けてきたが、現役で戦い続ける50代は、被写体として別格だ。……『挑戦そのもの』が物語になる歳だよ、あんたは"},
{sp:"narr", t:"カメラの前で語る言葉は、CLASHでも静かに拡散した。"},
{fx:{attention:4, sei:2, affection:{saijo:3}}},
{week:true},
],
},
ch5_genda_letter: {
title: "源田からの手紙",
steps: [
{sp:"narr", t:"源田巌から、直筆の手紙が届いた。震える字で、短く書かれていた。"},
{sp:"narr", t:"『お前の戦いは、もう私の知る戦いではない。だが、根は同じところにある。それで十分だ』"},
{sp:"me", t:"（先生……。言葉の少なさが、逆に重い）"},
{fx:{sei:2, stat:{read:0.2}}},
{week:true},
],
},

// ===== 55歳 =====
ch5_meet_f: {
title: "ケアとバズと新任講師",
steps: [
{sp:"narr", t:"心身ケアと護身フィットネスの合同イベントで、分野の違う顔ぶれと対面した。"},
{img:"hirano"},
{fx:{meet:["hirano","riko","nagi","cecilia"]}},
{sp:"hirano", t:"平松典子です。合気道と心身ケアを一緒に教えています。……先生の体の運用、ケアの視点で見ても見事です"},
{img:"riko"},
{sp:"riko", t:"高嶺純子です！ 脱出ガールって呼ばれてます。バズる護身術、先生はどう思います？ ……真面目な話も、聞きたいんです"},
{img:"nagi"},
{sp:"nagi", t:"水無月渚です！ クラヴマガ系フィットネスの講師やってます。声が大きいのが取り柄です！"},
{img:"cecilia"},
{sp:"cecilia", t:"セリーナ・グレース。護身プログラムのオンライン講座をやっています。……先生の護衛の映像、教材の参考にしています"},
{fx:{attention:3, affection:{hirano:3, riko:3, nagi:3, cecilia:3}}},
{week:true},
],
},
ch5_kohinata_match: {
title: "弟子の試合 ― 葵の初陣",
steps: [
{sp:"narr", t:"小日向葵が、アマ大会への出場を決めた。セコンドとして、その初陣に立つ。"},
{img:"kohinata"},
{sp:"kohinata", t:"先生、緊張で手が震えます。……でも、逃げません。守れる側になるための、最初の一歩です"},
{battle:"disciples5", win:[
{sp:"kohinata", t:"勝った……！ 私、本当に勝ちました！"},
{sp:"narr", t:"弟子の初勝利は、自分の勝利とは違う種類の喜びがあった。"},
{fx:{sei:3, attention:2, studentTrust:5, affection:{kohinata:5}}},
], lose:[
{sp:"kohinata", t:"……負けました。でも、逃げずに最後まで戦えました。それは、先生に教わったことです"},
{fx:{sei:2, studentTrust:3, affection:{kohinata:4}}},
]},
{week:true},
],
},
ch5_ingrid_bout: {
title: "同世代対決 ― イングリッドとの本戦",
steps: [
{sp:"narr", t:"イングリッド・ラーセンとの公式戦が組まれた。50代同士の頂上対決に、会場の注目が集まった。"},
{img:"ingrid"},
{sp:"ingrid", t:"さあ、円熟同士の極め合いよ。若い者には分からない景色を、二人で見せてあげましょう"},
{sp:"narr", t:"CLASHでは蒼木真也が、この一戦を評していた。"},
{sp:"aoki", t:"50代同士の試合を『衰え』で語る人は、寝技を知らない人だ。極め合いは、速さじゃなくて順番の取り合いだ。……この二人の順番の奪い合いは、若手の教材になる"},
{battle:"ingrid_b", win:[
{sp:"ingrid", t:"……完敗。でも、清々しいわ。私たちの歳の戦いは、負けても美しいのね"},
{fx:{sei:4, attention:4, affection:{ingrid:5}}},
], lose:[
{sp:"ingrid", t:"今日は私の日だったわ。……でも次は、あなたが取る番よ。私たちは、まだ終われないわね"},
{fx:{sei:2, attention:4, affection:{ingrid:4}}},
]},
{week:true},
],
},
ch5_body3: {
title: "回復は戦術から原則へ",
steps: [
{sp:"narr", t:"55歳。白鳥恵のケアプランが、一段階厳しいものに更新された。"},
{img:"shiratori"},
{sp:"shiratori", t:"回復の設計は、もう『戦術』ではなく『原則』です。戦う週と、回復する週を、先に決める。……その原則を守れる人だけが、60代のリングに立てます"},
{choice:[
{label:"ケア原則を道場の予定に組み込む", fx:{money:-60000, stat:{endure:0.3}, affection:{shiratori:3}}, say:[{sp:"narr", t:"原則として組み込んだ。長く戦う体は、設計で作るものだった。"}]},
{label:"生徒のケア体制づくりに投資する", fx:{money:-40000, studentTrust:5}, say:[{sp:"narr", t:"自分のケアの知恵を、道場全体の仕組みに変えた。師範期らしい投資だった。"}]},
]},
{week:true},
],
},

// ===== 56歳 =====
ch5_genda_farewell: {
title: "源田巌との別れ",
steps: [
{sp:"narr", t:"梅津久から、静かな知らせが届いた。源田巌が、眠るように息を引き取ったという。93歳だった。"},
{img:"umezu"},
{sp:"umezu", t:"大往生だ。……最後まで、自分の道場の話と、あんたの話をしていたよ"},
{sp:"narr", t:"葬儀は静かだった。形見として、源田が若い頃に締めていた帯が、自分の元に届けられた。"},
{sp:"me", t:"（19歳の私に、初段の入り口を開いてくれた人。……先生の世代が終わり、私たちが『見送る側』から『見送られる側』へ、静かに近づいていく）"},
{sp:"umezu", t:"泣くな。あんたはまだ、戦う側の人間だ。……巌の分まで、リングで見せてやれ"},
{fx:{sei:3, attention:2, affection:{umezu:5}, flags:{gendaFarewell:true}}},
{week:true},
],
},
ch5_umezu_last: {
title: "最後の稽古相手",
steps: [
{sp:"narr", t:"源田を見送った後、梅津久が言った。「今日は、わしと本気でやろう。それが、巌への手向けだ」"},
{img:"umezu"},
{sp:"umezu", t:"寝技は正直だ。悲しみも、年齢も、全部出る。……だからこそ、やるんだ"},
{battle:"umezu_last_b", win:[
{sp:"umezu", t:"……見事だ。巌も、向こうで笑ってるだろう。あんたは、あいつの最高の作品だ"},
{fx:{sei:3, expMain:6, affection:{umezu:5}}},
], lose:[
{sp:"umezu", t:"まだまだ、老骨も捨てたもんじゃない。……だが、あんたの目は前を向いている。それでいい"},
{fx:{sei:2, expMain:4, affection:{umezu:5}}},
]},
{week:true},
],
},
ch5_mamiya_pre: {
title: "決着への助走 ― 間宮の近況",
steps: [
{sp:"narr", t:"間宮健一の近況が、CLASHで話題になっていた。65歳を過ぎたライバル師範が、引退の時期を口にし始めたという。"},
{img:"mamiya"},
{sp:"mamiya", t:"看板さん。私の現役は、この10年で終わりだ。……だからこそ、最後の対決は、全部を賭ける。逃げるなよ"},
{sp:"narr", t:"蒼木真也の投稿が、静かに添えられていた。"},
{sp:"aoki", t:"引退を宣言してから戦う人は強い。失うものが『今日の試合』だけになるからだ。……受けて立つ側は、その覚悟ごと引き受けることになる"},
{fx:{attention:3, affection:{mamiya:3}}},
{week:true},
],
},
ch5_war_m11: {
title: "間宮ライン（11）― 最後の賭け戦",
steps: [
{sp:"narr", t:"師範対決を前にした、最後の賭けあり代表戦。10年にわたる弟子争奪の、最終ラウンドだった。"},
{img:"mamiya"},
{sp:"mamiya", t:"弟子の競い合いは、これで最後だ。……潔くやろう、看板さん"},
{battle:"mamiya_ace3", win:[
{sp:"mamiya", t:"……見事だ。約束は果たす。あとは、私とあんたの決着だけだな"},
{warWinM:true},
{fx:{sei:3, attention:3}},
], lose:[
{sp:"mamiya", t:"約束は約束だ。……だが、師範同士の決着は別だ。そこで取り返しに来い"},
{warLoseM:true},
{fx:{attention:2}},
]},
{week:true},
],
},

// ===== 57歳 =====
ch5_kohinata_indep: {
title: "葵の巣立ちの芽",
steps: [
{sp:"narr", t:"小日向葵が、護身セミナーの講師を任されるようになった。弟子が『教える側』に回り始める瞬間だった。"},
{img:"kohinata"},
{sp:"kohinata", t:"先生に教わった『守れる側になる』という言葉、今日は私が、生徒さんたちに伝えました。……ちゃんと届いた気がします"},
{sp:"me", t:"（楓が独立し、葵が教え始める。世代交代は、こうやって静かに進んでいく）"},
{fx:{sei:2, studentTrust:5, affection:{kohinata:5}, stat:{teach:0.3}}},
{week:true},
],
},
ch5_saotome_now2: {
title: "独立した楓の道場",
steps: [
{sp:"narr", t:"早乙女楓の道場を訪れた。独立した星弟子の道場は、若い生徒たちで賑わっていた。"},
{img:"saotome"},
{sp:"saotome", t:"先生の道場の『空気』を、ここでも作りたくて。……守るための強さ、という根っこは同じです"},
{fx:{sei:2, attention:2, affection:{saotome:4}}},
{week:true},
],
},
ch5_tier_late: {
title: "Tier表・師範期の評価",
steps: [
{sp:"narr", t:"ミラの最強Tier表、師範期の特別版が公開された。50代の現役だけを集めた回だった。"},
{img:"mira"},
{sp:"mira", t:"50代のTier表は、数字より『物語』で決まるんです。……あなたの順位の理由は、もう戦績じゃありません。『まだ戦う』という事実そのものです"},
{sp:"narr", t:"蒼木真也のコメントが、表の考察として引用されていた。"},
{sp:"aoki", t:"順位表は若い者の道具だ。50代の戦いに必要なのは順位じゃなくて、『なぜまだやるのか』の答えだ。……この表の上位は、全員その答えを持っている"},
{fx:{attention:3, sei:1}},
{week:true},
],
},
ch5_ono_table2: {
title: "千鶴の食卓と師範期の金",
steps: [
{sp:"narr", t:"大野千鶴の定食屋。師範期の道場経営の数字を、女将が静かに聞いてくれた。"},
{img:"ono"},
{sp:"ono", t:"50代の道場は、若い世代への投資の比率が上がるねえ。……それは『衰え』じゃなくて、『実りの使い方』だよ"},
{choice:[
{label:"体の管理を優先した食の契約を続ける", fx:{money:-60000, stat:{endure:0.3}, affection:{ono:3}}, say:[{sp:"narr", t:"食への投資は、回復の土台になった。師範期の体も、食で戦う。"}]},
{label:"弟子の育成費を優先する", fx:{money:-40000, studentTrust:5}, say:[{sp:"narr", t:"若い世代への投資を選んだ。道場の未来は、人の育ちで決まる。"}]},
]},
{week:true},
],
},

// ===== 58歳 =====
ch5_mamiya_final_prep: {
title: "最後の師範対決へ",
steps: [
{sp:"narr", t:"間宮健一との最後の師範対決の日程が、正式に決まった。59歳の年の、師範期フィナーレとして組まれるという。"},
{img:"mamiya"},
{sp:"mamiya", t:"看板さん。10年だ。40代の宣戦から、ここまで長かった。……最後は、二人だけの戦いにしよう。弟子も、賭けも、なしだ"},
{sp:"me", t:"（賭けなしの、純粋な師範対決。……間宮らしい、潔い終わり方だ）"},
{fx:{attention:4, affection:{mamiya:3}, flags:{mamiyaFinalSet:true}}},
{week:true},
],
},
ch5_checkup5: {
title: "白石遥の判断 ― 58歳",
steps: [
{sp:"narr", t:"本戦を前にした、白石遥のチェック。50代の体の現実と、付き合い方の最終確認だった。"},
{img:"shiraishi"},
{sp:"shiraishi", t:"出られます。ただし、回復の原則は絶対です。……あなたの50代は、管理で勝ってきた。その集大成を、最後に見せてください"},
{fx:{affection:{shiraishi:3}, stat:{read:0.2}}},
{week:true},
],
},
ch5_disciples_fest: {
title: "門下の集い",
steps: [
{sp:"narr", t:"道場の門下が一堂に会した。独立した早乙女楓、育った小日向葵、移籍してきた間宮道場の面々、そして古参の生徒たち。"},
{img:"kohinata"},
{sp:"kohinata", t:"先生の道場で出会った人たちが、こんなに……。私も、いつかこういう場所を作りたいです"},
{sp:"narr", t:"師範期の実りは、リングの結果だけではなかった。"},
{fx:{sei:3, studentTrust:6, affection:{kohinata:3, saotome:3}}},
{week:true},
],
},
ch5_media_last: {
title: "語られ始める50代",
steps: [
{sp:"narr", t:"霧島沙耶の特集記事『まだ戦う男たち』が公開された。50代の現役たちの現在地を追う、静かな良記事だった。"},
{img:"kirishima"},
{sp:"kirishima", t:"あなたの50代は、『挑戦そのものが物語になる』という言葉の証明です。……最終章があるなら、私はそれを書きたい"},
{fx:{attention:4, sei:2, affection:{kirishima:3}}},
{week:true},
],
},

// ===== 59歳・フィナーレ =====
ch5_final_intro: {
title: "師範期の総決算へ",
steps: [
{sp:"narr", t:"59歳。師範期の総決算の舞台が決まった。フィナーレの相手は、二人。"},
{sp:"narr", t:"間宮健一との最後の師範対決。そして、イングリッド・ラーセンとの同世代最終戦。50代の全部を問う、二つの壁。"},
{fx:{attention:3}},
{week:true},
],
},
ch5_final_check: {
title: "白石遥の最終判断 ― 師範期",
steps: [
{sp:"narr", t:"フィナーレを前に、白石遥の最終チェックが入った。"},
{img:"shiraishi"},
{sp:"shiraishi", t:"出られます。条件は、いつもどおり。回復を原則として計算すること。……50代の集大成を、見せてください"},
{fx:{affection:{shiraishi:3}, stat:{read:0.2}}},
{week:true},
],
},
ch5_final_prep: {
title: "決戦前夜 ― 59歳",
steps: [
{sp:"narr", t:"決戦前夜。道場に、生徒たちと、ゆかりの人々の声が集まった。早乙女楓、小日向葵、梅津久、そしてCLASHの向こうの無数の声。"},
{img:"umezu"},
{sp:"umezu", t:"巌の帯は、持っていくんだな。……あいつも一緒に、リングに上がるつもりでな"},
{sp:"me", t:"（40代の自分は、背負うものの多さで戦った。50代の自分は、見送った人と、育てた人の全部を背負って戦う。それが、師範期ということだ）"},
{fx:{sei:1, attention:1}},
{week:true},
],
},
ch5_finale_1: {
title: "最後の師範対決 vs 間宮健一",
steps: [
{sp:"narr", t:"フィナーレ第一戦。実況は音羽響、レフェリーは三好涼子。相手は間宮健一。40代の宣戦布告から10年、最後の師範対決だった。"},
{img:"mamiya"},
{sp:"mamiya", t:"看板さん。長かったな。……弟子も賭けもなし、二人だけの戦いだ。私の現役の、最後の一戦に付き合ってもらう"},
{battle:"mamiya_final_b", win:[
{sp:"mamiya", t:"……完敗だ。だが、清々しい。10年、あんたと競えたことが、私の師範人生の実りだ"},
{fx:{sei:5, attention:5, record:{finWins:1}}},
{jump:"ch5_finale_2"},
], lose:[
{sp:"mamiya", t:"……取ったぞ、看板さん。だが、どちらが勝っても同じだ。この10年が、答えだ"},
{fx:{sei:4, attention:5}},
{jump:"ch5_finale_2"},
]},
],
},
ch5_finale_2: {
title: "同世代最終戦 vs イングリッド・ラーセン",
steps: [
{sp:"narr", t:"間宮はリングを降りる前に、静かに言った。「私の現役は終わる。だが、あんたはまだ終わるな」。そして、最後の相手が待っていた。"},
{img:"ingrid"},
{sp:"ingrid", t:"さあ、同世代の最後の極め合いよ。……私たちの10年の、締めくくりにしましょう"},
{sp:"narr", t:"CLASHでは蒼木真也が、このフィナーレを評していた。"},
{sp:"aoki", t:"終わり方を知っている者同士の試合だ。勝敗より、『どう降りるか、どう続けるか』の方が重い。……若い者は、この順番の取り合いをよく見ておくといい"},
{battle:"ingrid_final_b", win:[
{sp:"narr", t:"判定の瞬間、会場が総立ちになった。師範期フィナーレ、勝利。同世代の極め合いは、静かな拍手に包まれた。"},
{sp:"ingrid", t:"……完敗。でも、最高の終わり方だわ。あなたはまだ、続けるのね。……その背中、私は見届ける側に回るわ"},
{fx:{sei:6, attention:5, money:1000000, flags:{grandChampion5:true, mamiyaSettled:true}, record:{cups:1, finWins:1}}},
{jump:"ch5_finale_end"},
], lose:[
{sp:"narr", t:"あと一歩、届かなかった。だが、同世代同士の極め合いの全ては、会場の記憶に刻まれた。"},
{sp:"ingrid", t:"いい戦いだったわ。……私たちの歳の戦いは、勝敗の先にあるもので決まるの"},
{fx:{sei:4, attention:4, money:300000, flags:{mamiyaSettled:true}}},
{jump:"ch5_finale_end"},
]},
],
},
ch5_finale_end: {
title: "第5章 完 ― 引退か、続行か",
steps: [
{sp:"narr", t:"フィナーレは終わった。59歳。師範期と呼ばれた十年が、幕を下ろそうとしている。間宮は現役を退き、両道場は門下同士の交流を続ける約束を交わした。長い競い合いは、互いを認め合う形で決着した。"},
{sp:"narr", t:"道場に戻ると、生徒たちが待っていた。小日向葵が言った。「先生は、60代も戦うんですよね？」"},
{sp:"me", t:"（体は正直に衰えた。だが、読みと深みはまだ伸びている。……ここで引退するのも、一つの答えだ。続けるのも、また一つの答えだ）"},
{choice:[
{label:"現役を続ける（第6章・晩年へ）", say:[
{sp:"narr", t:"「まだ、リングの先を見ていたい」。そう答えると、生徒たちの顔が明るくなった。60代の戦いが、静かに始まろうとしている。"},
{endChapter5:true},
]},
{label:"ここで引退する（早期エンディング）", say:[
{sp:"narr", t:"「……ここまでだ」。静かに告げると、道場はしばらく沈黙し、やがて大きな拍手に包まれた。師範期の男の引き際を、誰もが目に焼き付けた。"},
{endChapter5retire:true},
]},
]},
],
},
};

// ===== 裏ルート第5章フック（第139節の申し送り：uraTopReady 到達時の特別イベント） =====
// game.js の pickCh5Event が、S.flags.uraTopReady && 裏ルート継続中 && 未発火 のときに最優先で発火させる。
const CH5_URA_TOP_EVENT = {id:"ch5_ura_top", category:"ura", chapters:[5], steps:[
  {sp:"narr", t:"裏の世界で、静かな誘いが届いた。裏格が頂点の域に達した者だけに開かれる、『幹部候補』の席の話だった。"},
  {sp:"narr", t:"表のリングで『師範』と呼ばれる男が、裏では頂点の候補になる。二つの世界の頂点に、同時に手が届こうとしていた。"},
  {choice:[
    {label:"誘いを受け、裏の頂点を目指す", fx:{attention:2, aku:3}, say:[
      {sp:"narr", t:"誘いを受けた。師範期の裏の顔は、ここから本当の意味で動き出す。"},
      {fx:{flags:{uraTopJoined:true}}},
    ]},
    {label:"丁重に断り、表の戦いに専念する", fx:{sei:2}, say:[
      {sp:"narr", t:"断った。頂点の誘いは甘いが、50代の自分が守るべきものは、表の道場と門下だった。"},
      {fx:{flags:{uraTopDeclined:true}}},
    ]},
  ]},
]};

// ===== 第5章の週替わりイベント（共通プール） =====
const CH5_WEEK_EVENTS = [
  {id:"ch5_ev_street_legacy", category:"street", weight:2, chapters:[5], steps:[
    {sp:"narr", t:"夜の帰り道、若い選手が絡まれている場面に出くわした。間に入ると、相手は自分の顔を見て静かに引いていった。"},
    {choice:[
      {label:"若い選手に声をかけ、連絡先を渡す", fx:{sei:2, attention:1}, say:[{sp:"narr", t:"「師範期の看板」に守られた夜は、地域の小さな語り草になった。"}]},
      {label:"静かにその場を収めて立ち去る", fx:{sei:1}, say:[{sp:"narr", t:"名乗らずに去った。だが、見ていた人々の目が、道場の評判を運んでくれる。"}]},
    ]},
  ]},
  {id:"ch5_ev_dojo_grandkid", category:"dojo", weight:2, chapters:[5], minStudents:2, steps:[
    {sp:"narr", t:"第1章の頃からの古い門下が、成人した子供を連れて道場に来た。世代を超えて続く縁が、また一回りした。"},
    {choice:[
      {label:"子供の体験入門を受け入れる", fx:{sei:2, joinStudent:true}, say:[{sp:"narr", t:"親子二代の縁が、道場に新しい芽を運んできた（定員に空きがある場合）。"}]},
      {label:"昔話に花を咲かせる", fx:{studentTrust:4, sei:1}, say:[{sp:"narr", t:"語り継がれる道場であることの重みを、改めて感じた。"}]},
    ]},
  ]},
  {id:"ch5_ev_sns_master", category:"sns", weight:2, chapters:[5], steps:[
    {sp:"narr", t:"CLASHで『50代の現役は、もはや文化財』という投稿が話題になった。褒め言葉のようで、引退勧告のようでもある言葉だった。"},
    {choice:[
      {label:"「文化財は、まだ戦う」と返す", fx:{attention:3, sei:1}, say:[{sp:"narr", t:"短い返しが大きく拡散した。蒼木真也が『文化財は飾るものじゃなく、使うものだ』と添えて、さらに広がった。"}]},
      {label:"若い世代へのエールとして受け止める", fx:{attention:2, sei:2}, say:[{sp:"narr", t:"大人の対応に「師範期とはこういうことか」と称賛が集まった。"}]},
      {label:"煽り返して火に油を注ぐ", fx:{attention:4, aku:2}, say:[{sp:"narr", t:"数字は跳ねたが、穏やかなファン層からは少し距離を置かれた。"}]},
    ]},
  ]},
  {id:"ch5_ev_media_book", category:"media", weight:2, chapters:[5], minFameRank:2, steps:[
    {sp:"narr", t:"出版社から、『50代からの体の使い方』という教則本への監修依頼が来た。師範期の知恵を、本にする仕事だった。"},
    {choice:[
      {label:"監修を引き受ける", fx:{attention:3, sei:2, money:120000}, say:[{sp:"narr", t:"正直な体の記録は、同世代の読者に深く刺さった。監修料も入った。"}]},
      {label:"今は戦いに集中すると断る", fx:{expMain:4}, say:[{sp:"narr", t:"静かに断り、稽古に戻った。"}]},
    ]},
  ]},
  {id:"ch5_ev_baito_teacher", category:"baito", weight:2, chapters:[5], steps:[
    {sp:"narr", t:"警備バイトの現場で、若い警備員たちから体の使い方の相談を受けた。現場では、もう『大先生』と呼ばれる歳になっていた。"},
    {choice:[
      {label:"休憩時間に簡単な護身の型を教える", fx:{money:10000, stat:{teach:0.3}, sei:1, record:{works:1}}, say:[{sp:"narr", t:"佐竹が笑った。「あんたは、どこへ行っても指導者だな」"}]},
      {label:"警備の仕事に集中する", fx:{money:45000, record:{works:1}}, say:[{sp:"narr", t:"黙々とこなして手当を稼いだ。教える時間は、道場のために取っておく週もある。"}]},
    ]},
  ]},
  {id:"ch5_ev_dojo_succession", category:"dojo", weight:2, chapters:[5], minStudents:2, steps:[
    {sp:"narr", t:"古参の生徒が言った。「先生の道場を、将来誰が継ぐんですか」。師範期には、その問いが具体的な重さを持ち始める。"},
    {choice:[
      {label:"「継ぐ者を育てるのが、今の仕事だ」と答える", fx:{studentTrust:7, sei:1}, say:[{sp:"narr", t:"生徒たちの目に、目標の光が宿った。道場の世代交代は、静かに、しかし確かに始まっている。"}]},
      {label:"「まだ先の話だ」と笑って流す", fx:{studentTrust:2}, say:[{sp:"narr", t:"笑って流したが、その問いは自分の胸にも残った。"}]},
    ]},
  ]},
  {id:"ch5_ev_seminar_master", category:"media", weight:2, chapters:[5], minFameRank:3, steps:[
    {sp:"narr", t:"遠方の町から、高額セミナーの招聘が来た。『あの先生に習いたい』という声は、50代になって最も遠くへ届くようになっていた。"},
    {choice:[
      {label:"招聘を受けて遠征セミナーを行う", fx:{money:250000, fatigue:10, sei:2, attention:2, record:{seminars:1}}, say:[{sp:"narr", t:"満員の会場と、遠方からの生徒の熱。指導の高みは、確かに実を結んでいた。"}]},
      {label:"体の負担を考えて断る", fx:{sei:1}, say:[{sp:"narr", t:"丁重に断った。師範期は、引き受ける仕事の選び方も戦術だった。"}]},
    ]},
  ]},
  {id:"ch5_ev_old_rival_retire", category:"sns", weight:2, chapters:[5], steps:[
    {sp:"narr", t:"CLASHに、同世代ライバルの引退の報せが流れた。共に歳を取ってきた戦友が、また一人、リングを降りた。"},
    {choice:[
      {label:"労いの言葉を送る", fx:{sei:2, attention:1}, say:[{sp:"narr", t:"『お互い、よく戦った』。短いやり取りに、多くのファンが静かに反応した。"}]},
      {label:"静かに報せを見送る", fx:{expMain:3}, say:[{sp:"narr", t:"戦友の分まで、もう少し戦う。その決意を、稽古に変えた。"}]},
    ]},
  ]},
];
// ===== 第5章の生徒ドラマ（別枠） =====
const CH5_STUDENT_DRAMA = [
  {id:"ch5_stu_kohinata_coach", weight:2, chapters:[5], minStudents:1, steps:[
    {sp:"narr", t:"小日向葵が、初心者の指導を任されるようになった。教えることで学ぶ段階に、弟子が入り始めた。"},
    {choice:[
      {label:"指導ぶりを見守り、任せきる", fx:{studentTrust:7, sei:1}, say:[{sp:"narr", t:"弟子の指導は、少しぎこちないが真っ直ぐだった。道場の未来が、形を持ち始めている。"}]},
      {label:"横から細かく口を出す", fx:{studentTrust:2, stat:{teach:0.2}}, say:[{sp:"narr", t:"丁寧にはなったが、葵の勢いは少し削がれた。任せることの難しさを、師の側も学んでいた。"}]},
    ]},
  ]},
  {id:"ch5_stu_injury_care", weight:2, chapters:[5], minStudents:1, steps:[
    {sp:"narr", t:"生徒の一人が怪我をした。自分の古傷の経験が、そのまま若い世代への助言になった。"},
    {choice:[
      {label:"ケアの専門家につなぎ、復帰まで伴走する", fx:{studentTrust:8, money:-30000, sei:1}, say:[{sp:"narr", t:"「先生がいてくれてよかった」。師範期の師の値打ちは、こういう場面に出る。"}]},
      {label:"「怪我も稽古のうちだ」と突き放す", fx:{studentTrust:-4, aku:1}, say:[{sp:"narr", t:"若い頃の自分の言葉を、そのまま返してしまった。……少し、後悔が残った。"}]},
    ]},
  ]},
  {id:"ch5_stu_mamiya_exchange", weight:2, chapters:[5], minStudents:1, steps:[
    {sp:"narr", t:"間宮道場の門下生が、合同稽古に来るようになった。長年の競い合いが、若い世代の交流に形を変え始めている。"},
    {choice:[
      {label:"両道場の交流を正式な行事にする", fx:{studentTrust:6, sei:2}, say:[{sp:"narr", t:"ライバル同士の交流は、若い世代に新しい刺激を運んだ。"}]},
      {label:"成り行きに任せる", fx:{studentTrust:2}, say:[{sp:"narr", t:"交流は自然に育っていった。それもまた、師範期の時間の流れだった。"}]},
    ]},
  ]},
  {id:"ch5_stu_documentary", weight:2, chapters:[5], minStudents:1, steps:[
    {sp:"narr", t:"ドキュメンタリーの取材が、道場の日常にも入るようになった。生徒たちが、少し誇らしげに稽古している。"},
    {choice:[
      {label:"取材を受け入れ、道場の日常を見せる", fx:{attention:3, studentTrust:4}, say:[{sp:"narr", t:"飾らない日常の映像が、静かな反響を呼んだ。"}]},
      {label:"稽古の妨げにならない範囲に絞る", fx:{studentTrust:3}, say:[{sp:"narr", t:"線引きをした。道場は、まず稽古の場所だった。"}]},
    ]},
  ]},
];
// ===== 第5章の季節イベント（別枠） =====
const CH5_SEASONAL_EVENTS = [
  {id:"ch5_sea_summer_camp", category:"seasonal", weight:2, chapters:[5], window:[25,32], steps:[
    {sp:"narr", t:"夏。道場の合宿が組まれた。若い世代の体力に付き合うのはもう難しいが、指導の密度は今が一番高い。"},
    {choice:[
      {label:"指導に徹し、若手の底上げに集中する", fx:{studentTrust:6, stat:{teach:0.4}, fatigue:6}, say:[{sp:"narr", t:"合宿の終わり、生徒たちの目の色が変わっていた。師範期の夏だった。"}]},
      {label:"若手と一緒に体を動かしきる", fx:{fatigue:16, studentTrust:4, stat:{endure:0.2}}, say:[{sp:"narr", t:"無理はしたが、生徒たちとの距離は縮まった。回復には、たっぷり時間がかかった。"}]},
    ]},
  ]},
  {id:"ch5_sea_winter_joint", category:"seasonal", weight:2, chapters:[5], window:[41,48], steps:[
    {sp:"narr", t:"年末。近隣の道場との合同稽古と忘年会。間宮道場の面々も顔を見せ、ライバル同士の穏やかな年の瀬になった。"},
    {choice:[
      {label:"間宮と静かに杯を交わす", fx:{sei:2, attention:1}, say:[{sp:"narr", t:"「決着の年、楽しみにしている」。言葉少なな約束が、年の瀬に交わされた。"}]},
      {label:"生徒たちと一年を振り返る", fx:{studentTrust:5}, say:[{sp:"narr", t:"笑い声の絶えない、道場らしい忘年会になった。"}]},
    ]},
  ]},
  {id:"ch5_sea_spring_rookie", category:"seasonal", weight:2, chapters:[5], window:[9,16], steps:[
    {sp:"narr", t:"春。新年度の体験入門が増える季節。今年は『先生の師範期の指導を受けたい』という、遠方からの申し込みが目立った。"},
    {choice:[
      {label:"遠方の体験者も丁寧に受け入れる", fx:{sei:2, joinStudent:true}, say:[{sp:"narr", t:"新しい縁が、道場に春を運んできた（定員に空きがある場合）。"}]},
      {label:"既存の生徒の指導を優先する", fx:{studentTrust:4}, say:[{sp:"narr", t:"今いる生徒を大切にする姿勢が、道場の空気を作っていた。"}]},
    ]},
  ]},
  {id:"ch5_sea_autumn_memorial", category:"seasonal", weight:2, chapters:[5], window:[33,40], steps:[
    {sp:"narr", t:"秋。格闘技界の功労者を顕彰する式典に、招待が届いた。自分の名前が『功労』の側で呼ばれることが、もう珍しくなくなっていた。"},
    {choice:[
      {label:"式典に出席し、若い世代へ言葉を残す", fx:{sei:3, attention:2}, say:[{sp:"narr", t:"短いスピーチは、若い選手たちに静かに刺さったという。"}]},
      {label:"稽古を優先して欠席する", fx:{expMain:4}, say:[{sp:"narr", t:"顕彰より稽古を選んだ。それもまた、現役の答えだった。"}]},
    ]},
  ]},
];

// ===== バトル定義（第5章） =====
Object.assign(BATTLES, {
ingrid_spar: {title:"手合わせ vs イングリッド・ラーセン", enemyName:"イングリッド・ラーセン", enemyStyleName:"キャッチレスリング", img:"ingrid", hp:135, power:13, mode:"spar", foul:false,
comments:["実況「同世代同士の極め合いです！」","「円熟の読みと、極めの速さの競い合い」","観客「50代の戦いは、静かで重い」"]},
ingrid_b: {title:"同世代対決 vs イングリッド・ラーセン", enemyName:"イングリッド・ラーセン", enemyStyleName:"キャッチレスリング", img:"ingrid", hp:165, power:15, mode:"match", foul:true,
comments:["実況「50代同士の頂上対決です！」","「衰えと深みの競い合い」","観客総立ちの入場だった"]},
ingrid_final_b: {title:"師範期フィナーレ vs イングリッド・ラーセン", enemyName:"イングリッド・ラーセン", enemyStyleName:"キャッチレスリング", img:"ingrid", hp:180, power:15, mode:"match", foul:true,
comments:["実況「同世代の最後の極め合いです！」","「順番の取り合いが、若手の教材になる」","会場の熱気が最高潮に達する"]},
umezu_spar: {title:"寝技の稽古 vs 梅津久", enemyName:"梅津 久", enemyStyleName:"高専柔道", img:"umezu", hp:120, power:11, mode:"spar", foul:false,
comments:["実況「老練な寝技の圧です」","「高専柔道の抑え込みは、静かで重い」","源田の旧友同士の稽古"]},
umezu_last_b: {title:"最後の稽古 vs 梅津久", enemyName:"梅津 久", enemyStyleName:"高専柔道", img:"umezu", hp:135, power:12, mode:"spar", foul:false,
comments:["実況「源田への手向けの一戦です」","「寝技は正直だ」","両者の目に、若い頃の記憶がよぎる"]},
mamiya_ace4: {title:"交流戦 vs 間宮道場の若手", enemyName:"間宮道場の若手エース", enemyStyleName:"散打（さんだ）", img:"mamiya", hp:140, power:13, mode:"spar", foul:false,
comments:["実況「50代の対抗戦、若い世代が主役です」","両道場の生徒が見守っている","「師範同士の代理戦争、第二幕」"]},
mamiya_elite2: {title:"道場対抗戦・50代 vs 間宮道場No.2", enemyName:"間宮道場のNo.2", enemyStyleName:"散打（さんだ）", img:"mamiya", hp:165, power:14, mode:"match", foul:true,
comments:["実況「賭けありの代表戦です！」","両道場の生徒たちが固唾を飲む","「移籍の行方は――」"]},
mamiya_final_b: {title:"最後の師範対決 vs 間宮健一", enemyName:"間宮 健一", enemyStyleName:"散打（さんだ）", img:"mamiya", hp:185, power:16, mode:"match", foul:true,
comments:["実況「10年越しの師範対決、決着戦です！」","両道場の全生徒が見守る","「65歳の散打、最後の炎」"]},
disciples5: {title:"弟子の試合（セコンド采配）", enemyName:"アマ大会の対戦相手", enemyStyleName:"他流派", img:"kohinata", hp:65, power:7, mode:"spar", foul:false,
comments:["実況「弟子世代の火花です」","セコンドの声がリングに響く","「弟子の戦いは、師の戦いでもある」"]},
saotome_test: {title:"組み手 vs 早乙女楓", enemyName:"早乙女 楓", enemyStyleName:"弟子世代", img:"saotome", hp:150, power:14, mode:"spar", foul:false,
comments:["実況「育てた弟子が、師に挑みます！」","「世代交代の瞬間か」","道場の全員が見守っている"]},
cup55_b: {title:"師範期の本戦 vs 若手の実力者", enemyName:"若手の実力者", enemyStyleName:"総合格闘技", img:null, hp:160, power:14, mode:"match", foul:true,
comments:["実況「55歳の挑戦です！」","「読みと経験でどこまで行けるか」","若い世代が固唾を飲んで見ている"]},
});

// ===== 口説き固有イベント（第5章追加分：21名） =====
// 仕様は第123節どおり：flirt 4本（うち1本は贈り物）／ev1（好感25）／デート（好感40・固定2枠＋季節1枠）／ev2（好感55）／告白。
// pref の割り当ては第123節の案を現行名へ読み替えたもの（data-cast.js へ付与済み）。
Object.assign(ROMANCE, {
  ingrid: {title:"イングリッド・ラーセン", flirt:[
      [{sp:"ingrid", t:"あなたの極めの入り方、今日も静かだったわね。……歳を重ねた者の戦いは、音がしないの"}],
      [{sp:"ingrid", t:"北欧の冬は長いの。だから、温かい飲み物と静かな会話の価値が分かる。……あなたも、そちら側の人ね"}],
      [{sp:"ingrid", t:"若い選手が私たちを見て『文化財』ですって。……ふふ、現役の文化財同士、まだまだ戦いましょう"}],
      [{sp:"narr", t:"イングリッドに、北欧風のウールのマフラーを贈った。寒い国の人に、日本の冬の備えを。"},
       {sp:"ingrid", t:"……あら。私の国の冬を知っている人の贈り物ね。……ありがとう。大事にするわ"}],
    ], ev1:[
      {ep:"ingrid-ev1"},
      {sp:"narr", t:"稽古の後、二人で静かに茶を飲んだ。同世代同士の時間は、言葉が少なくても満ちていた。"},
      {sp:"ingrid", t:"若い頃は、勝つことが全てだった。でも50を過ぎて分かった。……戦い続ける理由は、勝敗の外にあるの"},
      {sp:"ingrid", t:"あなたにも、あるでしょう？ その理由が。……いつか聞かせて。私の理由と、交換しましょう"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、イングリッドを休日の外出に誘った。ライバルとしてではない彼女と会うのは、初めてだった。"},
      {sp:"ingrid", t:"あら、私を誘うの。……ふふ、同世代の誘いは、若い者の誘いより嬉しいものね。どこへ連れて行ってくれるの？"},
    ], dateSpots:[
      {label:"静かな湖畔のカフェ", good:true, say:[
        {sp:"ingrid", t:"湖の見える席……私の国の景色に似ている。……日本で、こんな静かな時間を持てるなんて思わなかった"},
        {sp:"narr", t:"温かい飲み物と湖の静けさの中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"賑やかな格闘技イベント会場", good:false, say:[
        {sp:"ingrid", t:"……活気は嫌いじゃないけれど、今日の私は、静かな方がよかったみたい。……でも、誘ってくれた気持ちは嬉しいわ"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。イングリッドが小さく「ありがとう」と言った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の並木を散歩", good:true, say:[
        {sp:"ingrid", t:"桜は短いから美しいのね。……私たちの戦いの時間も、同じかもしれない"},
      ]},
      summer:{label:"夕涼みのテラス席", good:true, say:[
        {sp:"ingrid", t:"夏の夕方は、私の国では一番の贅沢なの。……今日は、その贅沢をあなたと分け合えたわ"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"ingrid", t:"紅葉の色は、円熟の色ね。……歳を重ねることは、悪くないでしょう？"},
      ]},
      winter:{label:"雪景色の温泉街", good:true, say:[
        {sp:"ingrid", t:"雪と温泉。私の国の冬とは違う温かさね。……隣にあなたがいるからかしら"},
      ]},
    }, dateOutro:[
      {sp:"ingrid", t:"今日の時間、私の心にも静かに残りました。……『理由の交換』、近いうちにしましょうね"},
      {sp:"narr", t:"帰り道、イングリッドの歩みは静かで、穏やかだった。"},
    ], ev2:[
      {ep:"ingrid-ev2"},
      {sp:"narr", t:"夕方の体育館。極め合いの稽古の後、二人で座って静かな時間が流れた。"},
      {sp:"ingrid", t:"私の『戦い続ける理由』、聞いてくれる？ ……若い頃に極め損ねた、一つの形があるの。あれを完成させるまで、私は降りられない"},
      {sp:"ingrid", t:"……あなたの理由も、いつか聞かせて。理由を交換した者同士は、もう他人ではないのよ"},
    ], confessOk:[
      {sp:"ingrid", t:"……ふふ。52の私に、その言葉を。……あなたの目には、嘘がないわね。同世代の始まりは、静かで深いものにしましょう"},
      {sp:"narr", t:"イングリッド・ラーセンと、気持ちが通じ合った。ライバルの壁を越えた、円熟同士の始まりだった。"},
    ], confessNg:[
      {sp:"ingrid", t:"……ごめんなさい。今のあなたには、まだ戦いの方が大事みたい。……格が澄んだら、また来てちょうだい"},
    ]},
  kohinata: {title:"小日向 葵", flirt:[
      [{sp:"kohinata", t:"先生、今日の稽古の動き、動画で復習してきました！ ……『守れる側』に、少しは近づけてますか？"}],
      [{sp:"kohinata", t:"護身の講座で、先生の話を引用しちゃいました。……怒ります？ でも、生徒さんたち、すごく真剣に聞いてくれたんです"}],
      [{sp:"kohinata", t:"私、負けず嫌いなんです。……先生に追いつくのは無理でも、背中は絶対に見失いません"}],
      [{sp:"narr", t:"葵に、護身用の笛と小さなライトのセットを贈った。教える側に回り始めた弟子への、実用品だ。"},
       {sp:"kohinata", t:"わ……！ 講座で生徒さんにも勧められるやつです。……先生、私の仕事、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"kohinata-ev1"},
      {sp:"narr", t:"入門から少し経った日。葵が、護身を志した本当の理由を、ぽつりと話し始めた。"},
      {sp:"kohinata", t:"……昔、友達が怖い思いをした時、私、何もできなかったんです。あの無力感が、今の私の根っこです"},
      {sp:"kohinata", t:"だから、守れる側になりたい。……先生の背中が、その答えなんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、葵を休日の外出に誘った。稽古の場ではない彼女と会うのは、初めてだった。"},
      {sp:"kohinata", t:"え、私ですか……？ 稽古じゃない理由で会うの、初めてで……。で、どこに行くんですか？"},
    ], dateSpots:[
      {label:"防犯グッズ店と公園の散歩", good:true, say:[
        {sp:"kohinata", t:"この防犯ブザー、新しい型ですね！ ……あ、私、デートでも仕事の目線になっちゃう。……でも、先生となら、それも楽しいです"},
        {sp:"narr", t:"公園のベンチで、護身の話と、他愛ない話が半分ずつ流れた。"},
      ]},
      {label:"賑やかな格闘技ショップ巡り", good:false, say:[
        {sp:"kohinata", t:"品揃えはすごいけど……今日は、先生ともっと静かに話したかったかも、です"},
        {sp:"narr", t:"帰りは静かな道を選んだ。葵が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"kohinata", t:"桜の下を歩くの、稽古以外だと久しぶりです。……来年も咲いたら、また誘ってください"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"kohinata", t:"屋台の列に並ぶの、普段は苦手なのに……先生とだと、並ぶ時間まで楽しいです"},
      ]},
      autumn:{label:"紅葉の公園を散歩", good:true, say:[
        {sp:"kohinata", t:"紅葉、きれい……。先生と見る景色は、稽古場の景色と全然違いますね"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"kohinata", t:"光の街、きれい……。護身の講座で『明るい道を選ぶ』って教えてるんですけど、今日は別の意味で明るい道ですね"},
      ]},
    }, dateOutro:[
      {sp:"kohinata", t:"今日は、ありがとうございました。……弟子としてじゃなく、一人の人として見てもらえた気がして、嬉しかったです"},
      {sp:"narr", t:"帰り道、葵の歩みは少しだけ、大人びて見えた。"},
    ], ev2:[
      {ep:"kohinata-ev2"},
      {sp:"narr", t:"初めての大会の前夜。道場で二人きりの最終稽古が終わった。"},
      {sp:"kohinata", t:"先生。……私、明日勝っても負けても、絶対に逃げません。それが、先生に教わった一番大事なことです"},
      {sp:"kohinata", t:"……そして、もう一つ。私の『守りたいもの』の中に、先生も、入ってるんです"},
    ], confessOk:[
      {sp:"kohinata", t:"……！ 本当に、いいんですか。弟子の私で……。……でも、嬉しいです。師匠としてじゃなく、一人の人として、隣に立てるように、もっと強くなります"},
      {sp:"narr", t:"小日向葵と、気持ちが通じ合った。師弟の線を越えた、真っ直ぐな始まりだった。"},
    ], confessNg:[
      {sp:"kohinata", t:"……ごめんなさい。今の私では、先生の隣に立つ資格が、まだない気がします。……もっと強くなってから、もう一度聞いてください"},
    ]},
  lina: {title:"李 衣那", flirt:[
      [{sp:"lina", t:"先生の『混ぜ方』、ノートにまとめました。……理系の血が騒ぐんです。検証させてください"}],
      [{sp:"lina", t:"長拳の套路と、テコンドーの蹴り。混ぜると怒られることもあるけど……先生なら、分かってくれますよね"}],
      [{sp:"lina", t:"次の留学先、決めました。……帰ってきたら、また型を見てください"}],
      [{sp:"narr", t:"衣那に、武術の型の古い図解書を贈った。理系の探究者に、ふさわしい一冊だと思って。"},
       {sp:"lina", t:"……！ この本、探してたんです。先生、私の読みたいものを、どうして分かるんですか"}],
    ], ev1:[
      {ep:"lina-ev1"},
      {sp:"narr", t:"公園で套路を見せ合った休日。衣那の型は、理詰めで、しかし美しかった。"},
      {sp:"lina", t:"私、型を『数式』だと思ってるんです。美しい数式は、正しい。……でも最近、数式にできないものの価値も、分かってきました"},
      {sp:"lina", t:"先生の動きには、数式にできない部分が多い。……だから、研究しがいがあるんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、衣那を休日の外出に誘った。"},
      {sp:"lina", t:"私を誘うんですか？ 『検証』じゃない理由で会うのは初めてですね。……で、どこに行くんですか？"},
    ], dateSpots:[
      {label:"中華街の茶館で点心", good:true, say:[
        {sp:"lina", t:"この茶館、点心の蒸し加減が絶妙なんです。……型も料理も、火加減と順番が命ですね"},
        {sp:"narr", t:"お茶を注ぎ合う所作まで、彼女は絵になった。"},
      ]},
      {label:"大型スポーツ用品店", good:false, say:[
        {sp:"lina", t:"品揃えの分析は楽しいけど……今日は、先生ともっとゆっくり話したかったです"},
        {sp:"narr", t:"帰りは静かな茶店に寄った。衣那が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"lina", t:"桜の下の散歩は、数式にできない時間ですね。……悪くないです"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"lina", t:"屋台の行列の最適化を考えてたんですけど……先生と並ぶと、そんなのどうでもよくなります"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"lina", t:"紅葉の庭は、型の美しさに似ています。……先生と見る景色は、研究対象じゃなくていいんですね"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"lina", t:"光の配置、計算されてますね。……なんて、今日はそういう目で見ないことにします"},
      ]},
    }, dateOutro:[
      {sp:"lina", t:"今日は、ありがとうございました。……『検証できない時間』の価値、少し分かった気がします"},
      {sp:"narr", t:"帰り道、衣那の歩みは型のように、きれいだった。"},
    ], ev2:[
      {ep:"lina-ev2"},
      {sp:"narr", t:"演武会の舞台裏。出番を待つ二人だけの静かな時間だった。"},
      {sp:"lina", t:"……先生。私の研究の結論、出ました。先生の動きの『数式にできない部分』は、経験じゃありません。……『人を見る目』です"},
      {sp:"lina", t:"私も、その目が欲しい。……だから、まだ先生の側で学ばせてください"},
    ], confessOk:[
      {sp:"lina", t:"……計算外です。完全に。……でも、悪い気はしません。先生の隣は、私の研究の、最後の未踏領域ですね"},
      {sp:"narr", t:"李衣那と、気持ちが通じ合った。理系の探究者との、静かで確かな始まりだった。"},
    ], confessNg:[
      {sp:"lina", t:"……ごめんなさい。今の先生の言葉は、私の計算では、まだ本気と判定できません。……条件が揃ったら、また来てください"},
    ]},
  iwasaki: {title:"植松 歩", flirt:[
      [{sp:"iwasaki", t:"組手の感覚、まだ鈍ってないでしょ。……元王者の意地は、モデルの仕事じゃ消えないの"}],
      [{sp:"iwasaki", t:"撮影の現場で『元王者』って紹介されるの、複雑でね。……先生は、肩書きと戦い続ける人の気持ち、分かるでしょ"}],
      [{sp:"iwasaki", t:"50代で現役の先生を見てると、私もまだ、リングに未練があっていいんだって思える"}],
      [{sp:"narr", t:"歩に、組手用の新しいグローブを贈った。モデルの手ではなく、選手の手のための品だ。"},
       {sp:"iwasaki", t:"……分かってるね、先生。私の『選手の手』を見てくれる人は、もう少ないのに"}],
    ], ev1:[
      {ep:"iwasaki-ev1"},
      {sp:"narr", t:"組手稽古の後の体育館。二人で座って、汗の引くのを待った。"},
      {sp:"iwasaki", t:"王座を獲った頃の私は、強さしか見てなかった。……モデルに転身して、初めて『見られる戦い』の意味を知ったの"},
      {sp:"iwasaki", t:"先生の戦いは、その両方がある。……だから、目が離せないんだと思う"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、歩を休日の外出に誘った。"},
      {sp:"iwasaki", t:"私を誘うの？ ……ふふ、選手としてじゃなく、女として誘われるのは久しぶり。どこ行くの？"},
    ], dateSpots:[
      {label:"スポーツバーで試合観戦", good:true, say:[
        {sp:"iwasaki", t:"この選手の入り方、癖があるね。……あ、ごめん。デートでも解説しちゃう。……でも先生となら、それが一番楽しい"},
        {sp:"narr", t:"試合の話に花が咲き、時間はあっという間に過ぎた。"},
      ]},
      {label:"静かな美術館", good:false, say:[
        {sp:"iwasaki", t:"……静かな場所も嫌いじゃないけど、私たちには少し、物足りないかもね"},
        {sp:"narr", t:"帰りは川沿いの道を歩いた。歩が小さく笑った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"iwasaki", t:"桜の下を歩くの、選手時代は余裕がなくてね。……今の私には、ちょうどいい速さだ"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"iwasaki", t:"屋台の列、現役の頃ならイライラしてた。……先生と並ぶと、不思議と平気なの"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"iwasaki", t:"紅葉は、円熟の色だね。……先生の50代と、私のこれから。悪くない景色だ"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"iwasaki", t:"光の街は、モデルの現場みたい。……でも今日は、見られる側じゃなくていいのが嬉しい"},
      ]},
    }, dateOutro:[
      {sp:"iwasaki", t:"今日は、ありがとう。……『元王者』でも『モデル』でもなく、私として見てくれる人は、先生だけかも"},
      {sp:"narr", t:"帰り道、歩の歩みは選手のように、力強かった。"},
    ], ev2:[
      {ep:"iwasaki-ev2"},
      {sp:"narr", t:"夜の道場。引退とモデルの二足の草鞋について、歩が静かに話し始めた。"},
      {sp:"iwasaki", t:"……正直、リングに戻りたい気持ちと、このまま静かに生きる気持ちで、ずっと揺れてる"},
      {sp:"iwasaki", t:"でも、先生を見て決めた。……戻るなら、全部背負って戻る。先生みたいにね"},
    ], confessOk:[
      {sp:"iwasaki", t:"……先生に言われると、弱いな。……いいよ。元王者の意地も、モデルの顔も、全部見せる。先生の隣に立つわ"},
      {sp:"narr", t:"植松歩と、気持ちが通じ合った。選手同士の、力強い始まりだった。"},
    ], confessNg:[
      {sp:"iwasaki", t:"……ごめん。今の先生には、まだ『同業者』にしか見えない。……格が澄んだら、また来て"},
    ]},
  tsukishima: {title:"竹田 李奈", flirt:[
      [{sp:"tsukishima", t:"瓦割りの映像、再生数伸びてます！ ……でも私の売りは、ギャップじゃなくて型なんです。本物の型あっての演技"}],
      [{sp:"tsukishima", t:"撮影で求められるのは『映える動き』。でも、映える動きは、正しい型からしか出ないんです"}],
      [{sp:"tsukishima", t:"先生の型、一度じっくり見せてください。……演技の参考じゃなく、私自身の稽古として"}],
      [{sp:"narr", t:"李奈に、沖縄の海塩を使った手入れ用のオイルを贈った。瓦割りの手を労わる品だ。"},
       {sp:"tsukishima", t:"……！ 瓦を割る手のケアまで、気にかけてくれるなんて。……先生、見てる所が違いますね"}],
    ], ev1:[
      {ep:"tsukishima-ev1"},
      {sp:"narr", t:"映画撮影の現場見学。李奈の演技は、型の正確さで際立っていた。"},
      {sp:"tsukishima", t:"アクション女優って、消費される仕事だと思ってました。……でも、型を本物にすれば、歳を重ねても続けられる"},
      {sp:"tsukishima", t:"先生の50代が、その証明です。……私の目指す先は、あそこなんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、李奈を休日の外出に誘った。"},
      {sp:"tsukishima", t:"私を誘うんですか？ 撮影じゃない理由で会うの、初めてです。……どこに行くんですか？"},
    ], dateSpots:[
      {label:"沖縄料理店で食事", good:true, say:[
        {sp:"tsukishima", t:"この店の味、故郷の味に近いんです。……沖縄空手の話、故郷の話、両方できる人と来たかったんです"},
        {sp:"narr", t:"料理と型の話に花が咲いた。"},
      ]},
      {label:"大型家電量販店", good:false, say:[
        {sp:"tsukishima", t:"撮影機材は気になるけど……今日は、先生ともっとゆっくりしたかったです"},
        {sp:"narr", t:"帰りは静かな喫茶店に寄った。李奈が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"tsukishima", t:"桜の下の散歩、映画のワンシーンみたい。……でも今日は、演技じゃない私でいたいです"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"tsukishima", t:"屋台の賑わい、撮影の現場に似てます。……先生と並ぶと、不思議と落ち着きます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"tsukishima", t:"紅葉の庭は、型の撮影に使えそう……なんて、今日は仕事の目で見ないことにします"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"tsukishima", t:"光の街は、映画のセットみたい。……でも、先生との時間は、台本なしがいいですね"},
      ]},
    }, dateOutro:[
      {sp:"tsukishima", t:"今日は、ありがとうございました。……『女優』じゃなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、李奈の歩みは型のように、凛としていた。"},
    ], ev2:[
      {ep:"tsukishima-ev2"},
      {sp:"narr", t:"映画の試写の後、夜の街を二人で歩いた。"},
      {sp:"tsukishima", t:"……今日の試写、私の演技、どうでしたか。……先生の目が、一番厳しくて、一番欲しい批評なんです"},
      {sp:"tsukishima", t:"型の道も、演技の道も、先生みたいに長く続けたい。……その隣で、続けられたら、なおいいです"},
    ], confessOk:[
      {sp:"tsukishima", t:"……先生に言われると、台本なしでも言葉が出ます。……はい。私でよければ、隣に立たせてください"},
      {sp:"narr", t:"竹田李奈と、気持ちが通じ合った。表現者との、凛とした始まりだった。"},
    ], confessNg:[
      {sp:"tsukishima", t:"……ごめんなさい。今の先生の言葉は、まだ演技に聞こえます。……本気が澄んだら、また来てください"},
    ]},
  minase: {title:"水瀬 瑠奈", flirt:[
      [{sp:"minase", t:"先生！ 私の新しい自己プロデュース企画、見てくれました？ ……バラエティもリングも、全力で売るのが私です"}],
      [{sp:"minase", t:"転向の話、番組で全部話しました。……隠すより、開示した方が強いんです、私は"}],
      [{sp:"minase", t:"先生の渋さ、今の時代に逆にバズると思うんですよ。……プロデュース、させてください"}],
      [{sp:"narr", t:"瑠奈に、リングネーム入りの特注タオルを贈った。自己プロデュースの達人への、実用的な応援だ。"},
       {sp:"minase", t:"わあ……！ これ、番組で使えます！ ……先生、私の『売り方』、ちゃんと分かってくれてますね"}],
    ], ev1:[
      {ep:"minase-ev1"},
      {sp:"narr", t:"ジムで、瑠奈が撮影の裏側を見せてくれた。明るい笑顔の裏の、計算と努力が見えた。"},
      {sp:"minase", t:"バズるのって、偶然じゃないんです。全部、設計。……でも、設計できないものも、たまには欲しくなります"},
      {sp:"minase", t:"先生の戦い方は、設計できないものの塊です。……だから、目が離せないんですよ"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、瑠奈を休日の外出に誘った。"},
      {sp:"minase", t:"え、私を誘うんですか？ 企画じゃなくて、本当に？ ……じゃあ、どこに行くか、楽しみにしてます"},
    ], dateSpots:[
      {label:"収録後のカフェでお茶", good:true, say:[
        {sp:"minase", t:"ここのカフェ、照明が良くて映えるんです。……あ、職業病。でも、先生とだと素でいられます"},
        {sp:"narr", t:"カメラのない時間の中で、瑠奈の笑顔は少しだけ柔らかかった。"},
      ]},
      {label:"静かな図書館", good:false, say:[
        {sp:"minase", t:"……静かすぎて、落ち着かないかも。私、賑やかな場所の方が元気が出るんです"},
        {sp:"narr", t:"帰りは賑やかな商店街を歩いた。瑠奈の笑顔が戻った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"minase", t:"桜の写真、撮りたいけど……今日は、カメラなしで歩きたい気分です"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"minase", t:"屋台の賑わい、大好きです！ ……先生と並ぶと、並ぶ時間まで楽しいんですよね"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"minase", t:"紅葉、映えますね……って、また職業病。今日は目に焼き付けるだけにします"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"minase", t:"光の街、最高に映える……！ でも先生、今日の主役は景色じゃなくて、私たちですよ"},
      ]},
    }, dateOutro:[
      {sp:"minase", t:"今日は、ありがとうございました。……『設計できない時間』って、こういうことですね"},
      {sp:"narr", t:"帰り道、瑠奈の歩みは軽やかだった。"},
    ], ev2:[
      {ep:"minase-ev2"},
      {sp:"narr", t:"夜のジム。瑠奈が、転向の本音を静かに話し始めた。"},
      {sp:"minase", t:"……全部開示してきたけど、一つだけ、まだ言えてないことがあります。……強がってる私を、そのまま見てくれる人が、欲しいんです"},
      {sp:"minase", t:"先生は、そういう目で見てくれる。……だから、ここでは素でいられるんです"},
    ], confessOk:[
      {sp:"minase", t:"……！ 計算も設計も、全部吹っ飛びました。……はい。私でよければ、隣に立たせてください"},
      {sp:"narr", t:"水瀬瑠奈と、気持ちが通じ合った。発信者の、素顔の始まりだった。"},
    ], confessNg:[
      {sp:"minase", t:"……ごめんなさい。今の先生の言葉、まだ『企画』に聞こえます。……本気が澄んだら、また来てください"},
    ]},
  luna: {title:"木村 芽衣", flirt:[
      [{sp:"luna", t:"先生、『ルナ・バレッジ』の新しい映像、見てくれました？ 海外のコメント、すごいんです！"}],
      [{sp:"luna", t:"コスプレと蹴り、両方本気なんです。……どっちも『魅せる戦い』ですから"}],
      [{sp:"luna", t:"先生とのコラボ動画、絶対バズりますって！ ……ダメですか？ じゃあ、まず稽古から"}],
      [{sp:"narr", t:"芽衣に、蹴りの稽古用の特注レガースを贈った。看板技を磨く彼女への、実用品だ。"},
       {sp:"luna", t:"わあ……！ 私の蹴りに合わせたサイズです。……先生、私の戦い方、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"luna-ev1"},
      {sp:"narr", t:"撮影スタジオで、芽衣がコスプレ衣装の試着を見せてくれた。衣装の向こうの、選手の目があった。"},
      {sp:"luna", t:"ビジュアル先行って言われるんです。……でも、蹴りの中身で黙らせるのが、私のやり方です"},
      {sp:"luna", t:"先生は、最初から中身を見てくれました。……それが、一番嬉しかったんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、芽衣を休日の外出に誘った。"},
      {sp:"luna", t:"え、私を誘うんですか？ 撮影じゃなくて？ ……じゃあ、どこに行くか、楽しみにしてます"},
    ], dateSpots:[
      {label:"電気街を散歩", good:true, say:[
        {sp:"luna", t:"この街、私のホームです！ ……先生と歩くと、いつもの街が違って見えます"},
        {sp:"narr", t:"賑やかな街の中で、二人の時間は弾んでいた。"},
      ]},
      {label:"静かな日本庭園", good:false, say:[
        {sp:"luna", t:"……静かで綺麗ですけど、私には少し、落ち着かないかもです"},
        {sp:"narr", t:"帰りは賑やかな通りを選んだ。芽衣の笑顔が戻った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"luna", t:"桜と私、どっちが映えますか？ ……なんて、今日は写真なしで歩きたいです"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"luna", t:"屋台の列、並ぶの苦手なんですけど……先生とだと、並ぶ時間まで楽しいです"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"luna", t:"紅葉の色、私の衣装の新色に使えそう……って、また仕事の話ですね"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"luna", t:"光の街、私の世界です！ ……でも先生、今日は景色より、私を見てくださいね"},
      ]},
    }, dateOutro:[
      {sp:"luna", t:"今日は、ありがとうございました。……『映える』じゃない時間も、悪くないですね"},
      {sp:"narr", t:"帰り道、芽衣の歩みは軽やかだった。"},
    ], ev2:[
      {ep:"luna-ev2"},
      {sp:"narr", t:"ジムで、蹴りの稽古を二人でした。芽衣の蹴りは、映像で見るより重かった。"},
      {sp:"luna", t:"……先生にだけ、言います。バズるの、楽しいけど、時々疲れるんです。数字のためだけに蹴ってる気がして"},
      {sp:"luna", t:"でも今日は違いました。先生が見ててくれたから、『魅せる』じゃなく『戦う』ために蹴れました"},
    ], confessOk:[
      {sp:"luna", t:"……！ 数字も映像も関係なく、嬉しいです。……はい。私でよければ、隣に立たせてください"},
      {sp:"narr", t:"木村芽衣と、気持ちが通じ合った。蹴り手との、弾むような始まりだった。"},
    ], confessNg:[
      {sp:"luna", t:"……ごめんなさい。今の先生の言葉、まだ『コラボの誘い』に聞こえます。……本気が澄んだら、また来てください"},
    ]},
});

Object.assign(ROMANCE, {
  shizuku: {title:"杉山 静香", flirt:[
      [{sp:"shizuku", t:"黒帯は増えたけど、学ぶことは減らないわね。……先生の寝技、今度じっくり研究させて"}],
      [{sp:"shizuku", t:"ボディコンテストの体づくりと、格闘技の体づくりは違うの。……両方分かる人は、少ないわ"}],
      [{sp:"shizuku", t:"解説の仕事、最近増えてるの。……円熟同士の極め合いの解説は、私の十八番になりそう"}],
      [{sp:"narr", t:"静香に、柔術着の手入れ用の特注ケースを贈った。黒帯の道具を大事にする人への品だ。"},
       {sp:"shizuku", t:"……気が利くわね。道具を大事にする人は、戦い方も丁寧なの。……ありがとう"}],
    ], ev1:[
      {ep:"shizuku-ev1"},
      {sp:"narr", t:"柔術道場で、黒帯同士の語らい。静香の寝技の哲学は、深くて実践的だった。"},
      {sp:"shizuku", t:"私、体を作ることに人生をかけてきたの。……でも、体は衰える。最後に残るのは、技術と、それを伝える言葉よ"},
      {sp:"shizuku", t:"先生の戦いは、その『残るもの』の見本みたい。……だから、近くで見ていたいの"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、静香を休日の外出に誘った。"},
      {sp:"shizuku", t:"あら、私を誘うの。……ふふ、解説者としてじゃなく、一人の女としてね。どこへ行くの？"},
    ], dateSpots:[
      {label:"プロテインバーのカフェ", good:true, say:[
        {sp:"shizuku", t:"ここのメニュー、体づくりの人間には天国ね。……先生と栄養の話で盛り上がれるなんて、思わなかった"},
        {sp:"narr", t:"体と戦いの話に花が咲いた。"},
      ]},
      {label:"賑やかなショッピングモール", good:false, say:[
        {sp:"shizuku", t:"……賑やかすぎて、少し疲れるわね。私は、静かな場所で深い話をする方が好き"},
        {sp:"narr", t:"帰りは静かな川沿いを歩いた。静香が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"shizuku", t:"桜の下の散歩は、体にも心にも効くわ。……先生と歩くと、歩幅が合うのね"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"shizuku", t:"屋台の食べ物、栄養計算しちゃうのが職業病。……今日は、計算なしで楽しむわ"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"shizuku", t:"紅葉の庭は、円熟の色ね。……体は衰えても、色づくものはあるのよ"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"shizuku", t:"光の街は、体が温まるわけじゃないけど、心は温まるわね。……隣の人のおかげかしら"},
      ]},
    }, dateOutro:[
      {sp:"shizuku", t:"今日は、ありがとう。……『黒帯』でも『解説者』でもなく、私として見てくれる時間だったわ"},
      {sp:"narr", t:"帰り道、静香の歩みは静かで、力強かった。"},
    ], ev2:[
      {ep:"shizuku-ev2"},
      {sp:"narr", t:"解説収録の後の控室。二人だけの静かな時間だった。"},
      {sp:"shizuku", t:"……先生。私の解説の原点は、実は先生の試合なの。デビュー前の私が、先生の寝技の映像を何百回も見た"},
      {sp:"shizuku", t:"憧れが、いつからか別の気持ちに変わってた。……歳を重ねた女の告白は、静かにするものね"},
    ], confessOk:[
      {sp:"shizuku", t:"……ふふ。静かな返事で、ごめんなさい。……でも、本気よ。先生の隣は、私の長い憧れの先にある場所だもの"},
      {sp:"narr", t:"杉山静香と、気持ちが通じ合った。黒帯同士の、深い始まりだった。"},
    ], confessNg:[
      {sp:"shizuku", t:"……ごめんなさい。今の先生には、まだ『同業者』の目しか感じないわ。……格が澄んだら、また来て"},
    ]},
  keira: {title:"ケイト・レン", flirt:[
      [{sp:"keira", t:"人気先行って言われるのは、慣れてます。……でも中身で追いつくのが、今の私の戦いです"}],
      [{sp:"keira", t:"先生の試合、研究ノートが3冊目に入りました。……ファンじゃなく、選手として見てます"}],
      [{sp:"keira", t:"ビジュアルで入って、実力で残る。それが私の設計図です。……先生の50代は、その完成形ですね"}],
      [{sp:"narr", t:"ケイトに、試合研究用の革表紙のノートを贈った。研究熱心な新星への品だ。"},
       {sp:"keira", t:"……！ ノートの質、すごくいいです。……先生、私の『研究する姿』を見ててくれたんですね"}],
    ], ev1:[
      {ep:"keira-ev1"},
      {sp:"narr", t:"撮影スタジオでの対談。ケイトの言葉は、人気者らしからぬほど真剣だった。"},
      {sp:"keira", t:"人気は、借り物だと思ってます。……実力だけが、自分のものです。だから、焦るんです。追いつく前に、人気が先に消費されそうで"},
      {sp:"keira", t:"先生みたいに、実力で残った人の隣にいると、焦りが静まるんです。……不思議です"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、ケイトを休日の外出に誘った。"},
      {sp:"keira", t:"私を誘うんですか？ 取材じゃなくて、本当に？ ……じゃあ、どこに行くか、楽しみにしてます"},
    ], dateSpots:[
      {label:"おしゃれなカフェでランチ", good:true, say:[
        {sp:"keira", t:"ここのカフェ、ずっと気になってました。……先生と来ると、映えより味を楽しめますね"},
        {sp:"narr", t:"戦いと人気の話が、静かに深まっていった。"},
      ]},
      {label:"武術用品の量販店", good:false, say:[
        {sp:"keira", t:"品揃えはすごいけど……今日は、先生ともっとゆっくり話したかったです"},
        {sp:"narr", t:"帰りは静かなカフェに寄った。ケイトが小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"keira", t:"桜の下の散歩、写真に撮りたいけど……今日は、目に焼き付けるだけにします"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"keira", t:"屋台の列、人気者は並ぶのも仕事みたいで……先生と並ぶと、普通の人に戻れます"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"keira", t:"紅葉の庭は、静かで深いですね。……私も、こういう深さが欲しいです"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"keira", t:"光の街は、私の戦場みたいなもの。……でも今日は、戦場じゃなくていいのが嬉しいです"},
      ]},
    }, dateOutro:[
      {sp:"keira", t:"今日は、ありがとうございました。……『人気者』じゃなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、ケイトの歩みは軽やかだった。"},
    ], ev2:[
      {ep:"keira-ev2"},
      {sp:"narr", t:"試合前日の静かなジム。ケイトが、人気と実力の間で揺れる本音を話した。"},
      {sp:"keira", t:"……明日の試合、人気のためじゃなく、自分のために戦います。先生に、そう教わった気がするから"},
      {sp:"keira", t:"私の設計図の最後には、先生の隣に立つ私がいるんです。……まだ、設計の途中ですけど"},
    ], confessOk:[
      {sp:"keira", t:"……！ 設計図、完成しちゃいましたね。……はい。私でよければ、隣に立たせてください"},
      {sp:"narr", t:"ケイト・レンと、気持ちが通じ合った。新星との、真っ直ぐな始まりだった。"},
    ], confessNg:[
      {sp:"keira", t:"……ごめんなさい。今の先生の言葉は、まだ『人気取り』に聞こえます。……本気が澄んだら、また来てください"},
    ]},
  nakahara: {title:"高本 菜月", flirt:[
      [{sp:"nakahara", t:"うちの道場のVLOG、見てくれた？ ……日常系の柔術チャンネル、地味だけど続いてるの"}],
      [{sp:"nakahara", t:"地方の道場は、看板が全部背負うの。……先生の道場経営の話、今度じっくり聞かせて"}],
      [{sp:"nakahara", t:"生徒の子供が、もう中学生になったよ。……道場って、人の人生と一緒に歳を取るんだね"}],
      [{sp:"narr", t:"菜月に、道場の名入れタオルのセットを贈った。地方道場の看板への、実用的な応援だ。"},
       {sp:"nakahara", t:"わあ、道場で使えるやつだ。……先生、看板の苦労が分かる人の贈り物だね。ありがとう"}],
    ], ev1:[
      {ep:"nakahara-ev1"},
      {sp:"narr", t:"地方道場の日常。菜月のVLOG撮影に付き合いながら、道場の話を聞いた。"},
      {sp:"nakahara", t:"看板インストラクターって、強いだけじゃダメなの。……『この人に習いたい』と思わせる、何かが要る"},
      {sp:"nakahara", t:"先生の道場には、それがある。……私も、いつかそうなりたいんだ"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、菜月を休日の外出に誘った。"},
      {sp:"nakahara", t:"私を誘うの？ ……ふふ、看板同士の休日だね。どこ行くの？"},
    ], dateSpots:[
      {label:"地元の商店街を歩く", good:true, say:[
        {sp:"nakahara", t:"この商店街、私の道場の生徒さんのお店も多いの。……先生と歩くと、紹介したくなっちゃう"},
        {sp:"narr", t:"地域に根ざした日常の温かさが、二人の時間に流れていた。"},
      ]},
      {label:"都会の大型イベント会場", good:false, say:[
        {sp:"nakahara", t:"……規模はすごいけど、私には少し、落ち着かないかも。地元の空気の方が好きだな"},
        {sp:"narr", t:"帰りは静かな喫茶店に寄った。菜月が小さく笑った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"nakahara", t:"桜の下の散歩は、道場の花見みたい。……先生と二人だと、少し違うけどね"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"nakahara", t:"屋台の列、生徒の子たちと並ぶのとは違うね。……先生と並ぶ時間は、静かでいいな"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"nakahara", t:"紅葉の庭は、道場の中庭にも欲しいくらい。……歳を重ねた場所の美しさだね"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"nakahara", t:"光の街は都会の顔だね。……でも、温かいのは、隣の人のおかげかな"},
      ]},
    }, dateOutro:[
      {sp:"nakahara", t:"今日は、ありがとう。……『看板』同士じゃなく、一人の人として見てくれる時間だった"},
      {sp:"narr", t:"帰り道、菜月の歩みは道場への帰り道のように、確かだった。"},
    ], ev2:[
      {ep:"nakahara-ev2"},
      {sp:"narr", t:"夕方の道場。生徒が帰った後、二人だけの静かな時間だった。"},
      {sp:"nakahara", t:"……先生。私の道場の『この人に習いたい』の正体、最近分かったの。……『この人の隣にいたい』と、同じ気持ちなんだと思う"},
      {sp:"nakahara", t:"私にとって、その人は、もう決まってるんだ。……遠くの、大きな道場の看板の人"},
    ], confessOk:[
      {sp:"nakahara", t:"……ふふ。やっと言ってくれた。……いいよ。看板同士、支え合っていこう。先生の隣は、私の場所だ"},
      {sp:"narr", t:"高本菜月と、気持ちが通じ合った。姉御肌の看板との、温かい始まりだった。"},
    ], confessNg:[
      {sp:"nakahara", t:"……ごめんね。今の先生には、まだ『同業の先輩』の目しか感じない。……格が澄んだら、また来て"},
    ]},
  mishima: {title:"阿部 歌乃", flirt:[
      [{sp:"mishima", t:"兄との稽古、今日も負けました。……兄妹エースって言われるけど、兄はまだ遠いんです"}],
      [{sp:"mishima", t:"モデルの撮影、柔道着じゃない私も、結構いけるんですよ。……見に来ます？"}],
      [{sp:"mishima", t:"先生の試合、兄と二人で研究しました。……兄が『あの読みは、歳を取らないと出ない』って"}],
      [{sp:"narr", t:"歌乃に、柔道着の帯留めの特注品を贈った。兄妹エースの妹への品だ。"},
       {sp:"mishima", t:"……！ 帯留め、素敵です。……先生、私の『柔道家としての顔』を見ててくれたんですね"}],
    ], ev1:[
      {ep:"mishima-ev1"},
      {sp:"narr", t:"柔道場で、歌乃が兄の話をした。その目には、尊敬と、追いつきたい炎があった。"},
      {sp:"mishima", t:"兄は、私の最初の師匠なんです。……でも、いつまでも『妹』のままじゃいたくない"},
      {sp:"mishima", t:"先生は、弟子を『一人の師範』に育てる人ですよね。……私も、そうなりたいんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、歌乃を休日の外出に誘った。"},
      {sp:"mishima", t:"私を誘うんですか？ 兄への挨拶は……冗談です。どこに行くんですか？"},
    ], dateSpots:[
      {label:"ファッション街を散歩", good:true, say:[
        {sp:"mishima", t:"この通りの店、モデルの仕事でよく来るんです。……先生と歩くと、仕事じゃない顔でいられます"},
        {sp:"narr", t:"華やかな街の中で、二人の時間は弾んでいた。"},
      ]},
      {label:"静かな博物館", good:false, say:[
        {sp:"mishima", t:"……静かで立派ですけど、私には少し、堅いかもです"},
        {sp:"narr", t:"帰りは賑やかな通りを歩いた。歌乃の笑顔が戻った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"mishima", t:"桜の下の散歩、撮影以外だと久しぶりです。……来年も咲いたら、また誘ってください"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"mishima", t:"屋台の列、兄と並んだ頃を思い出します。……先生と並ぶのは、また違う気持ちですけど"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"mishima", t:"紅葉の庭は、柔道着じゃない私の撮影にも使えそう……って、また仕事の話ですね"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"mishima", t:"光の街は、モデルの現場みたい。……でも今日は、見られる側じゃなくていいのが嬉しいです"},
      ]},
    }, dateOutro:[
      {sp:"mishima", t:"今日は、ありがとうございました。……『妹』でも『モデル』でもなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、歌乃の歩みは軽やかだった。"},
    ], ev2:[
      {ep:"mishima-ev2"},
      {sp:"narr", t:"大会の後、河川敷を二人で歩いた。"},
      {sp:"mishima", t:"……今日、初めて兄に一本取れたんです。……報告したい人が、真っ先に浮かんだのが、先生でした"},
      {sp:"mishima", t:"兄を越える日が来ても、私の『特別な人』の席は、もう決まってるんです"},
    ], confessOk:[
      {sp:"mishima", t:"……！ 兄にも、まだ言ってません。……はい。私でよければ、隣に立たせてください"},
      {sp:"narr", t:"阿部歌乃と、気持ちが通じ合った。兄妹エースの妹との、真っ直ぐな始まりだった。"},
    ], confessNg:[
      {sp:"mishima", t:"……ごめんなさい。今の先生の言葉は、まだ『先輩』の言葉に聞こえます。……本気が澄んだら、また来てください"},
    ]},
  aihara: {title:"黒木 麻衣", flirt:[
      [{sp:"aihara", t:"師範のチャンネル、今日の受け身の動画、もうすぐ公開です。……先生、見てくれますか？"}],
      [{sp:"aihara", t:"小柄な私が大きな相手に投げられる絵が、チャンネルの看板なんです。……受け身は、負けじゃないんですよ"}],
      [{sp:"aihara", t:"先生の道場の空気、動画で見て憧れてました。……静かで、深いんです"}],
      [{sp:"narr", t:"麻衣に、受け身の稽古用に手編みのリストバンドを贈った。小柄な看板娘への、実用品だ。"},
       {sp:"aihara", t:"わあ……！ 手編み、温かいです。……先生、私の『受け手としての仕事』を見ててくれたんですね"}],
    ], ev1:[
      {ep:"aihara-ev1"},
      {sp:"narr", t:"合気道の動画撮影の現場。麻衣の受け身は、美しく、正確だった。"},
      {sp:"aihara", t:"受け手って、目立たない仕事なんです。……でも、受けが良くないと、技は美しくならない"},
      {sp:"aihara", t:"先生は、受け手の仕事を分かってくれる人です。……それって、すごく特別なことなんですよ"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、麻衣を休日の外出に誘った。"},
      {sp:"aihara", t:"私を誘うんですか？ 撮影じゃなくて、本当に？ ……どこに行くんですか、楽しみです"},
    ], dateSpots:[
      {label:"和カフェで甘味", good:true, say:[
        {sp:"aihara", t:"ここの甘味、ずっと気になってたんです。……先生と食べると、甘さが増す気がします"},
        {sp:"narr", t:"静かな和の空間で、二人の時間は穏やかに流れた。"},
      ]},
      {label:"賑やかな格闘技イベント", good:false, say:[
        {sp:"aihara", t:"……賑やかで楽しいですけど、今日は先生と、静かに話したかったかもです"},
        {sp:"narr", t:"帰りは静かな通りを歩いた。麻衣が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"aihara", t:"桜の下の散歩、受け身の稽古以外だと久しぶりです。……来年も、誘ってくださいね"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"aihara", t:"屋台の列に並ぶの、普段は苦手なのに……先生とだと、並ぶ時間まで楽しいです"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"aihara", t:"紅葉の庭は、合気の『円』の美しさに似ています。……先生と見る景色は、特別です"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"aihara", t:"光の街、きれい……。受け手の私が、今日は『見られる側』なのが不思議です"},
      ]},
    }, dateOutro:[
      {sp:"aihara", t:"今日は、ありがとうございました。……『看板娘』じゃなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、麻衣の歩みは受け身のように、柔らかかった。"},
    ], ev2:[
      {ep:"aihara-ev2"},
      {sp:"narr", t:"夕方の道場で、受け身の稽古に付き合った。"},
      {sp:"aihara", t:"……先生の投げ、受けるたびに思うんです。力を、相手に渡さない優しさがあるって"},
      {sp:"aihara", t:"私の受け身は、先生の技のためにあるんじゃないかって……最近、そんな気がしてます"},
    ], confessOk:[
      {sp:"aihara", t:"……！ 本当に、いいんですか。受け手の私で……。……嬉しいです。先生の隣は、私の特等席です"},
      {sp:"narr", t:"黒木麻衣と、気持ちが通じ合った。看板娘との、柔らかな始まりだった。"},
    ], confessNg:[
      {sp:"aihara", t:"……ごめんなさい。今の先生の言葉は、まだ受け止めきれません。……気持ちが澄んだら、また来てください"},
    ]},
  yukishiro: {title:"結城 唯", flirt:[
      [{sp:"yukishiro", t:"次の演武の構成、決めました。……先生に、最初に見てほしいんです"}],
      [{sp:"yukishiro", t:"居合の美しさは、静けさの中にあります。……先生の戦いにも、同じ静けさがあるんです"}],
      [{sp:"yukishiro", t:"杖術の型、最近やっと形になってきました。……表現者としての私の、新しい顔です"}],
      [{sp:"narr", t:"唯に、刀の鍔を象った文鎮を贈った。武芸の表現者への、静かな品だ。"},
       {sp:"yukishiro", t:"……鍔の文鎮。……先生、私の『表現』を、武芸として見ててくれたんですね。……ありがとうございます"}],
    ], ev1:[
      {ep:"yukishiro-ev1"},
      {sp:"narr", t:"演武イベントの舞台裏。唯の演武は、静けさそのものが技だった。"},
      {sp:"yukishiro", t:"演武は、戦いではありません。……でも、戦いの心を伝える、唯一の形でもあるんです"},
      {sp:"yukishiro", t:"先生の戦いには、その心が今も生きています。……だから、私の表現の芯に、先生がいるんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、唯を休日の外出に誘った。"},
      {sp:"yukishiro", t:"私を誘ってくださるんですか。……演武の場ではない私と会うのは、初めてですね。どこへ参りましょう"},
    ], dateSpots:[
      {label:"骨董市を回る", good:true, say:[
        {sp:"yukishiro", t:"古い武具の鍔……この時代の細工は、静かで深いです。……先生と回ると、一つひとつの品に物語が見えます"},
        {sp:"narr", t:"古い品々の間で、二人の時間は静かに流れた。"},
      ]},
      {label:"賑やかなショッピングモール", good:false, say:[
        {sp:"yukishiro", t:"……活気は嫌いではありませんが、私たちには少し、騒がしいですね"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。唯が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の庭園を訪ねる", good:true, say:[
        {sp:"yukishiro", t:"桜の庭は、演武の舞台のようです。……先生と見る景色は、表現の源になります"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"yukishiro", t:"祭りの賑わいは、静けさの価値を教えてくれます。……先生と並ぶ時間は、その両方があります"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"yukishiro", t:"紅葉の庭は、円熟の色です。……先生の50代と、この庭は、よく似ています"},
      ]},
      winter:{label:"雪の庭園を訪ねる", good:true, say:[
        {sp:"yukishiro", t:"雪の庭の静けさは、居合の心そのものです。……隣に先生がいるから、なお深いです"},
      ]},
    }, dateOutro:[
      {sp:"yukishiro", t:"今日は、ありがとうございました。……『表現者』ではなく、私として見てくださる時間でした"},
      {sp:"narr", t:"帰り道、唯の歩みは型のように、静かで美しかった。"},
    ], ev2:[
      {ep:"yukishiro-ev2"},
      {sp:"narr", t:"月夜の庭園。演武の後の静かな時間だった。"},
      {sp:"yukishiro", t:"……先生。私の表現の芯に先生がいると言いましたが……最近、その芯が、少し違う形に変わってきました"},
      {sp:"yukishiro", t:"憧れではなく、隣に立ちたいという形に。……月夜の告白は、静かにするものですよね"},
    ], confessOk:[
      {sp:"yukishiro", t:"……はい。静かに、深く、受け取ります。……先生の隣は、私の表現の、最後の舞台です"},
      {sp:"narr", t:"結城唯と、気持ちが通じ合った。女武芸者との、静かな始まりだった。"},
    ], confessNg:[
      {sp:"yukishiro", t:"……ごめんなさい。今の先生の心には、まだ騒ぐものが残っています。……心が澄んだら、またお越しください"},
    ]},
  sakura: {title:"佐藤 明里", flirt:[
      [{sp:"sakura", t:"剣道の広報誌、今月号の表紙は私です。……『界隈の顔』の仕事、責任が重いんです"}],
      [{sp:"sakura", t:"称号先行型って言われることもあります。……でも、顔の仕事が、剣道の裾野を広げてるのも事実です"}],
      [{sp:"sakura", t:"先生みたいな『語れるベテラン』が、界隈には必要なんです。……広報の目で見ても、間違いありません"}],
      [{sp:"narr", t:"明里に、竹刀の手入れ用の椿油を贈った。剣道の顔への、実用品だ。"},
       {sp:"sakura", t:"……！ 竹刀の手入れまで気にかけてくれるなんて。……先生、私の『剣士としての顔』を見ててくれたんですね"}],
    ], ev1:[
      {ep:"sakura-ev1"},
      {sp:"narr", t:"剣道の広報撮影の現場。明里の構えは、広報の顔であると同時に、本物の剣士のものだった。"},
      {sp:"sakura", t:"『顔』の仕事は、楽じゃありません。……でも、子供たちが剣道を始めるきっかけになるなら、意味があるんです"},
      {sp:"sakura", t:"先生の50代は、その『意味』の証明です。……だから、私の広報の芯に、先生がいるんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、明里を休日の外出に誘った。"},
      {sp:"sakura", t:"私を誘うんですか？ 取材じゃなくて、本当に？ ……どこに行くんですか、楽しみです"},
    ], dateSpots:[
      {label:"書店とカフェを回る", good:true, say:[
        {sp:"sakura", t:"武道書のコーナー、先生と回ると勉強になります。……広報の仕事にも、恋にも、同じくらい本気なんです、私"},
        {sp:"narr", t:"本とお茶の香りの中で、二人の時間は穏やかに流れた。"},
      ]},
      {label:"賑やかな格闘技ショップ", good:false, say:[
        {sp:"sakura", t:"品揃えはすごいけど……今日は、先生ともっと静かに話したかったです"},
        {sp:"narr", t:"帰りは静かなカフェに寄った。明里が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"sakura", t:"桜の下の散歩、広報の撮影以外だと久しぶりです。……来年も、誘ってくださいね"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"sakura", t:"屋台の列に並ぶの、普段は苦手なのに……先生とだと、並ぶ時間まで楽しいです"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"sakura", t:"紅葉の庭は、剣道の『残心』の美しさに似ています。……先生と見る景色は、特別です"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"sakura", t:"光の街は、広報の現場みたい。……でも今日は、見られる側じゃなくていいのが嬉しいです"},
      ]},
    }, dateOutro:[
      {sp:"sakura", t:"今日は、ありがとうございました。……『界隈の顔』じゃなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、明里の歩みは剣士のように、凛としていた。"},
    ], ev2:[
      {ep:"sakura-ev2"},
      {sp:"narr", t:"大会の後の体育館。二人だけの静かな時間だった。"},
      {sp:"sakura", t:"……先生。私の広報の芯に先生がいると言いましたが……最近、その芯が、仕事の話じゃなくなってきました"},
      {sp:"sakura", t:"『語れるベテラン』としてじゃなく、一人の人として、隣にいたいんです"},
    ], confessOk:[
      {sp:"sakura", t:"……！ 広報の言葉じゃなく、本音で言います。……はい。私でよければ、隣に立たせてください"},
      {sp:"narr", t:"佐藤明里と、気持ちが通じ合った。剣道の顔との、凛とした始まりだった。"},
    ], confessNg:[
      {sp:"sakura", t:"……ごめんなさい。今の先生の言葉は、まだ『取材』に聞こえます。……本気が澄んだら、また来てください"},
    ]},
});

Object.assign(ROMANCE, {
  morishita: {title:"森山 菜緒美", flirt:[
      [{sp:"morishita", t:"暴力の構造を教える仕事は、地味です。……でも、先生の『守る戦い』は、私たちの理論の実践編なんです"}],
      [{sp:"morishita", t:"NPOの講座、来月は先生の護衛の記録を教材にします。……現場の知恵は、理論より強いんです"}],
      [{sp:"morishita", t:"『簡単です』と売る護身術が、一番危ない。……先生は、その対極にいる人です"}],
      [{sp:"narr", t:"菜緒美に、護身の理論書の初版本を贈った。知性派の講師への、静かな品だ。"},
       {sp:"morishita", t:"……初版本。……先生、私の『理論家としての顔』を、大事に見ててくださったんですね。ありがとうございます"}],
    ], ev1:[
      {ep:"morishita-ev1"},
      {sp:"narr", t:"護身講座の後の教室。菜緒美の講義は、構造を暴く知的なものだった。"},
      {sp:"morishita", t:"私の仕事は、暴力が起きる『前』の構造を変えることです。……地味で、数字にもなりにくい"},
      {sp:"morishita", t:"でも、先生の道場は、その構造の外に『守れる場所』を作っている。……理論と実践が、やっと出会えた気がします"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、菜緒美を休日の外出に誘った。"},
      {sp:"morishita", t:"私を誘ってくださるんですか。……講座の打ち合わせではない理由で会うのは、初めてですね。どこへ参りましょう"},
    ], dateSpots:[
      {label:"静かな図書館カフェ", good:true, say:[
        {sp:"morishita", t:"本に囲まれた場所は、私のホームです。……先生とだと、本の話も、戦いの話も、同じ深さでできますね"},
        {sp:"narr", t:"静かな空間で、二人の会話は深く、穏やかに流れた。"},
      ]},
      {label:"賑やかな格闘技イベント", good:false, say:[
        {sp:"morishita", t:"……活気は嫌いではありませんが、私たちには少し、騒がしいですね"},
        {sp:"narr", t:"帰りは静かな裏通りを選んだ。菜緒美が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"morishita", t:"桜の下の散歩は、構造の外にある時間ですね。……悪くありません"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"morishita", t:"祭りの賑わいは、社会の健康の証拠です。……先生と並ぶと、その一員になれた気がします"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"morishita", t:"紅葉の庭は、円熟の色です。……先生の50代と、よく似ています"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"morishita", t:"光の多い街は、安全な街でもあります。……隣に先生がいるから、なお安心ですね"},
      ]},
    }, dateOutro:[
      {sp:"morishita", t:"今日は、ありがとうございました。……『講師』ではなく、私として見てくださる時間でした"},
      {sp:"narr", t:"帰り道、菜緒美の歩みは静かで、確かだった。"},
    ], ev2:[
      {ep:"morishita-ev2"},
      {sp:"narr", t:"NPO事務所の夕方。資料を前に、二人だけの静かな時間だった。"},
      {sp:"morishita", t:"……先生。私の理論の、最後の欠けたピースが分かりました。『守る場所には、守りたい人がいる』という、単純な事実です"},
      {sp:"morishita", t:"私にとって、その人は……もう、決まっているんです"},
    ], confessOk:[
      {sp:"morishita", t:"……はい。理論ではなく、本音で答えます。……先生の隣は、私の理論の、実践の場所ですね"},
      {sp:"narr", t:"森山菜緒美と、気持ちが通じ合った。知性派講師との、静かな始まりだった。"},
    ], confessNg:[
      {sp:"morishita", t:"……ごめんなさい。今の先生の言葉は、まだ構造の外に出ていません。……心が澄んだら、またお越しください"},
    ]},
  sawamura: {title:"三沢 織江", flirt:[
      [{sp:"sawamura", t:"『簡単です』とは、絶対に言わない。それが私の護身術の、唯一の広告文句です"}],
      [{sp:"sawamura", t:"元王者でも、技は過信しません。……過信した瞬間、護身は崩れるんです"}],
      [{sp:"sawamura", t:"先生の護衛の記録、セミナーで使わせてもらってます。……現実の記録は、何よりの教材です"}],
      [{sp:"narr", t:"織江に、防犯用の高輝度ライトを贈った。現実派の講師への、実用品だ。"},
       {sp:"sawamura", t:"……実用一点張りの贈り物。……先生、私の『現実派の顔』を、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"sawamura-ev1"},
      {sp:"narr", t:"防犯セミナーの後の会場。織江の講義は、地味で、しかし命に直結するものだった。"},
      {sp:"sawamura", t:"護身術は、勝つ技術じゃありません。……『帰る』ための技術です。その現実を、若い講師ほど言いたがらない"},
      {sp:"sawamura", t:"先生の戦いは、その現実と地続きです。……だから、信頼できるんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、織江を休日の外出に誘った。"},
      {sp:"sawamura", t:"私を誘うんですか？ セミナーの話じゃない理由で会うのは、初めてです。……どこに行くんですか"},
    ], dateSpots:[
      {label:"地域の見回りを兼ねた散歩", good:true, say:[
        {sp:"sawamura", t:"この通りの死角、講座で使えます。……あ、職業病ですね。でも、先生と歩くと、見回りも楽しいんです"},
        {sp:"narr", t:"現実的な話と、他愛ない話が半分ずつ流れた。"},
      ]},
      {label:"高級なホテルのラウンジ", good:false, say:[
        {sp:"sawamura", t:"……立派な場所ですけど、私には少し、現実離れしてますね"},
        {sp:"narr", t:"帰りは庶民的な商店街を歩いた。織江の笑顔が戻った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"sawamura", t:"桜の下の散歩は、安全な時間の象徴ですね。……先生と歩くと、その象徴が本物になります"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"sawamura", t:"祭りの警備配置、気になりますけど……今日は、楽しむ側に回ります"},
      ]},
      autumn:{label:"紅葉の公園を散歩", good:true, say:[
        {sp:"sawamura", t:"紅葉の公園は、見通しが良くて安全です。……なんて、今日はそういう目で見ないことにします"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"sawamura", t:"光の多い道は、安全な道です。……先生と歩く道は、なおさらですね"},
      ]},
    }, dateOutro:[
      {sp:"sawamura", t:"今日は、ありがとうございました。……『講師』じゃなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、織江の歩みは現実的で、温かかった。"},
    ], ev2:[
      {ep:"sawamura-ev2"},
      {sp:"narr", t:"道場で、現実的な護身の話をする夕方だった。"},
      {sp:"sawamura", t:"……先生。護身の最後の答えは、技術じゃありません。……『帰りたい場所がある』ことです"},
      {sp:"sawamura", t:"私の帰りたい場所は……最近、先生の道場の近くなんです"},
    ], confessOk:[
      {sp:"sawamura", t:"……はい。現実的に、素直に答えます。……先生の隣は、私の帰りたい場所です"},
      {sp:"narr", t:"三沢織江と、気持ちが通じ合った。現実派の元王者との、確かな始まりだった。"},
    ], confessNg:[
      {sp:"sawamura", t:"……ごめんなさい。今の先生の言葉は、まだ現実味が足りません。……本気が澄んだら、また来てください"},
    ]},
  uno: {title:"宇部 由記乃", flirt:[
      [{sp:"uno", t:"持論は『逃げるが勝ち』。……元官僚の私が言うと、説得力があるらしいんです"}],
      [{sp:"uno", t:"遅咲きの師範代です。……先生みたいに長く続ける人が、私の目標なんです"}],
      [{sp:"uno", t:"先生の護衛の記録、教材にさせてもらってます。……『逃がす判断』の見本として"}],
      [{sp:"narr", t:"由記乃に、古武術の型の写本を贈った。元官僚の几帳面な講師への品だ。"},
       {sp:"uno", t:"……写本。……先生、私の『学ぶ姿勢』を、ちゃんと見ててくださったんですね。ありがとうございます"}],
    ], ev1:[
      {ep:"uno-ev1"},
      {sp:"narr", t:"古武術の稽古場で、型を見せ合った。由記乃の型は、几帳面で、正確だった。"},
      {sp:"uno", t:"役人を辞めて、この道に入った時は、周りに止められました。……でも、遅咲きには、遅咲きの深さがあるんです"},
      {sp:"uno", t:"先生の50代は、その証明です。……私の目指す先は、あそこなんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、由記乃を休日の外出に誘った。"},
      {sp:"uno", t:"私を誘ってくださるんですか。……講座の話ではない理由で会うのは、初めてですね。どこへ参りましょう"},
    ], dateSpots:[
      {label:"昔ながらの喫茶店", good:true, say:[
        {sp:"uno", t:"ここの喫茶店、役人時代によく来たんです。……先生と来ると、昔の私に自慢できますね"},
        {sp:"narr", t:"静かな店内で、二人の時間は穏やかに流れた。"},
      ]},
      {label:"賑やかな格闘技イベント", good:false, say:[
        {sp:"uno", t:"……活気は嫌いではありませんが、私たちには少し、騒がしいですね"},
        {sp:"narr", t:"帰りは静かな通りを選んだ。由記乃が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"uno", t:"桜の下の散歩は、遅咲きの私には特別です。……咲く時期は、人それぞれですね"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"uno", t:"祭りの賑わいは、逃げる必要のない平和の証拠です。……先生と並ぶと、その平和が増します"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"uno", t:"紅葉の庭は、円熟の色です。……遅咲きの色でもありますね"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"uno", t:"光の街は、帰り道が安全な街です。……隣に先生がいるから、なおさらですね"},
      ]},
    }, dateOutro:[
      {sp:"uno", t:"今日は、ありがとうございました。……『講師』ではなく、私として見てくださる時間でした"},
      {sp:"narr", t:"帰り道、由記乃の歩みは几帳面で、温かかった。"},
    ], ev2:[
      {ep:"uno-ev2"},
      {sp:"narr", t:"夕方の公園で、由記乃が『逃げるが勝ち』の持論を、静かに深く語った。"},
      {sp:"uno", t:"……逃げるが勝ち、の本当の意味は、『帰る場所を守る』ことです。……私の帰る場所は、最近、先生の近くなんです"},
      {sp:"uno", t:"遅咲きの恋は、静かに育てるものですよね"},
    ], confessOk:[
      {sp:"uno", t:"……はい。遅咲きですが、深く答えます。……先生の隣は、私の帰る場所です"},
      {sp:"narr", t:"宇部由記乃と、気持ちが通じ合った。遅咲きの師範代との、静かな始まりだった。"},
    ], confessNg:[
      {sp:"uno", t:"……ごめんなさい。今の先生の言葉は、まだ時期尚早のようです。……心が澄んだら、またお越しください"},
    ]},
  hirano: {title:"平松 典子", flirt:[
      [{sp:"hirano", t:"合気道とケアは、私の中で一つのものです。……戦う体と、癒す手は、同じ体ですから"}],
      [{sp:"hirano", t:"先生の体の運用、ケアの視点で見ても見事です。……長く戦う人の、体の使い方です"}],
      [{sp:"hirano", t:"心身ケアの講座、今度は先生の道場でも開きたいんです。……生徒さんたちの体のために"}],
      [{sp:"narr", t:"典子に、アロマのケアオイルのセットを贈った。セラピスト武道家への品だ。"},
       {sp:"hirano", t:"……良い香りのオイルです。……先生、私の『癒す手』を、大事に見ててくださったんですね"}],
    ], ev1:[
      {ep:"hirano-ev1"},
      {sp:"narr", t:"ケアの施術室で、体の話をした。典子の手は、戦う手であると同時に、癒す手だった。"},
      {sp:"hirano", t:"私は、戦いで壊れた体を、たくさん見てきました。……だから、壊れる前のケアを教える仕事をしているんです"},
      {sp:"hirano", t:"先生の体は、ケアの教科書のようです。……長く戦う人の、体の履歴が読めます"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、典子を休日の外出に誘った。"},
      {sp:"hirano", t:"私を誘ってくださるんですか。……ケアの話ではない理由で会うのは、初めてですね。どこへ参りましょう"},
    ], dateSpots:[
      {label:"薬膳カフェで昼食", good:true, say:[
        {sp:"hirano", t:"ここの薬膳、体の巡りを考えた献立なんです。……先生と栄養の話ができるのは、楽しいですね"},
        {sp:"narr", t:"体と心の話に花が咲いた。"},
      ]},
      {label:"賑やかなショッピングモール", good:false, say:[
        {sp:"hirano", t:"……賑やかすぎて、少し疲れますね。私は、静かな場所で深く話す方が好きです"},
        {sp:"narr", t:"帰りは静かな川沿いを歩いた。典子が小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"hirano", t:"桜の下の散歩は、心身の巡りに効きます。……先生と歩くと、歩幅が合うんです"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"hirano", t:"祭りの賑わいは、心の栄養ですね。……今日は、ケアする側じゃなくていいのが嬉しいです"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"hirano", t:"紅葉の庭は、円熟の色です。……体は衰えても、色づくものはあるんです"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"hirano", t:"光の街は、心が温まりますね。……隣の人のおかげかもしれません"},
      ]},
    }, dateOutro:[
      {sp:"hirano", t:"今日は、ありがとうございました。……『ケアする人』ではなく、私として見てくださる時間でした"},
      {sp:"narr", t:"帰り道、典子の歩みは柔らかく、温かかった。"},
    ], ev2:[
      {ep:"hirano-ev2"},
      {sp:"narr", t:"心身ケア講座の後、静かな和室で二人だけの時間だった。"},
      {sp:"hirano", t:"……先生。ケアする側の人間は、自分の心のケアを後回しにしがちなんです。……私も、そうです"},
      {sp:"hirano", t:"でも、先生の隣にいると、心が休まるんです。……これが、私の『ケア』なのかもしれません"},
    ], confessOk:[
      {sp:"hirano", t:"……はい。静かに、深く、受け取ります。……先生の隣は、私の心のケアの場所です"},
      {sp:"narr", t:"平松典子と、気持ちが通じ合った。セラピスト武道家との、温かい始まりだった。"},
    ], confessNg:[
      {sp:"hirano", t:"……ごめんなさい。今の先生の心には、まだ騒ぐものが残っています。……心が澄んだら、またお越しください"},
    ]},
  riko: {title:"高嶺 純子", flirt:[
      [{sp:"riko", t:"脱出ガールの新しい動画、見てくれました？ ……バズる護身術って言われますけど、中身は真面目なんですよ"}],
      [{sp:"riko", t:"コント型の護身術、馬鹿にされることもあります。……でも、入り口が広いのは大事なんです"}],
      [{sp:"riko", t:"先生の護衛の記録、動画の教材にしたいんです。……本物の記録は、コントより強いんです"}],
      [{sp:"narr", t:"純子に、撮影用の明るい色のリストバンドを贈った。バズる護身術の象徴への、映える実用品だ。"},
       {sp:"riko", t:"わあ、映える色！ ……先生、私の『見せ方』、ちゃんと分かってくれてますね"}],
    ], ev1:[
      {ep:"riko-ev1"},
      {sp:"narr", t:"護身コント動画の撮影現場。純子の演技は明るく、しかし型は真面目だった。"},
      {sp:"riko", t:"笑いで入って、真面目に終わる。それが私の設計なんです。……入り口で笑った人が、最後は真剣に聞いてくれる"},
      {sp:"riko", t:"先生の戦いは、その『最後の真剣さ』の塊です。……だから、教材にしたいんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、純子を休日の外出に誘った。"},
      {sp:"riko", t:"私を誘うんですか？ 撮影じゃなくて、本当に？ ……どこに行くか、楽しみにしてます"},
    ], dateSpots:[
      {label:"遊園地のような賑やかなスポット", good:true, say:[
        {sp:"riko", t:"この賑わい、私のホームです！ ……先生と歩くと、いつもの場所が違って見えます"},
        {sp:"narr", t:"賑やかな場所で、二人の時間は弾んでいた。"},
      ]},
      {label:"静かな図書館", good:false, say:[
        {sp:"riko", t:"……静かすぎて、落ち着かないかもです。私、賑やかな方が元気が出るんです"},
        {sp:"narr", t:"帰りは賑やかな商店街を歩いた。純子の笑顔が戻った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"riko", t:"桜の写真、撮りたいけど……今日は、カメラなしで歩きたい気分です"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"riko", t:"屋台の賑わい、大好きです！ ……先生と並ぶと、並ぶ時間まで楽しいんです"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"riko", t:"紅葉、映えますね……って、また職業病。今日は目に焼き付けるだけにします"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"riko", t:"光の街、最高に映える……！ でも先生、今日の主役は景色じゃなくて、私たちですよ"},
      ]},
    }, dateOutro:[
      {sp:"riko", t:"今日は、ありがとうございました。……『バズる人』じゃなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、純子の歩みは軽やかだった。"},
    ], ev2:[
      {ep:"riko-ev2"},
      {sp:"narr", t:"夜のスタジオ。純子が、バズの裏側を静かに語った。"},
      {sp:"riko", t:"……バズるの、楽しいけど、時々疲れるんです。数字のためだけに笑ってる気がして"},
      {sp:"riko", t:"でも、先生の前では、素でいられます。……それが、一番の休息なんです"},
    ], confessOk:[
      {sp:"riko", t:"……！ 数字も映像も関係なく、嬉しいです。……はい。私でよければ、隣に立たせてください"},
      {sp:"narr", t:"高嶺純子と、気持ちが通じ合った。脱出ガールとの、弾むような始まりだった。"},
    ], confessNg:[
      {sp:"riko", t:"……ごめんなさい。今の先生の言葉、まだ『企画』に聞こえます。……本気が澄んだら、また来てください"},
    ]},
  nagi: {title:"水無月 渚", flirt:[
      [{sp:"nagi", t:"先生！ 今日のレッスン、過去一の盛り上がりでした！ ……声の大きさは、元気の証拠です！"}],
      [{sp:"nagi", t:"クラヴマガ系フィットネス、キツいけど楽しいのが売りなんです。……先生も一度、受けてみます？"}],
      [{sp:"nagi", t:"新任講師の私が言うのもなんですけど……先生の護身の型、レッスンに取り入れたいんです"}],
      [{sp:"narr", t:"渚に、レッスン用の吸汗速乾タオルを贈った。大声と笑顔の講師への、実用品だ。"},
       {sp:"nagi", t:"わあ、助かります！ ……先生、私のレッスン、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"nagi-ev1"},
      {sp:"narr", t:"フィットネススタジオのレッスン後。渚の大声と笑顔の裏に、真剣な指導者ぶりがあった。"},
      {sp:"nagi", t:"私のレッスンは、うるさいって言われます。……でも、声を出すことは、護身の第一歩なんです。助けを呼ぶ声は、武器なんです"},
      {sp:"nagi", t:"先生の『守る戦い』は、その声の先にあるものです。……だから、憧れるんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、渚を休日の外出に誘った。"},
      {sp:"nagi", t:"私を誘うんですか？ レッスンじゃなくて、本当に？ ……どこに行くか、楽しみにしてます！"},
    ], dateSpots:[
      {label:"スポーツ用品店を回る", good:true, say:[
        {sp:"nagi", t:"このウェア、レッスンで使えそうです！ ……あ、職業病ですね。でも、先生と回ると楽しいです"},
        {sp:"narr", t:"元気な笑顔と、二人の時間は弾んでいた。"},
      ]},
      {label:"静かな美術館", good:false, say:[
        {sp:"nagi", t:"……静かすぎて、声を出すのを我慢するのが大変です。私、賑やかな方が合ってます"},
        {sp:"narr", t:"帰りは賑やかな通りを歩いた。渚の笑顔が戻った。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"nagi", t:"桜の下の散歩、レッスン以外だと久しぶりです。……来年も、誘ってくださいね！"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"nagi", t:"屋台の賑わい、大好きです！ ……先生と並ぶと、並ぶ時間まで楽しいんです"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"nagi", t:"紅葉、きれいです！ ……静かな景色も、たまにはいいですね。先生とだと、特に"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"nagi", t:"光の街、元気が出ます！ ……でも先生、今日の主役は景色じゃなくて、私たちですよ"},
      ]},
    }, dateOutro:[
      {sp:"nagi", t:"今日は、ありがとうございました！ ……『講師』じゃなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、渚の歩みは軽やかだった。"},
    ], ev2:[
      {ep:"nagi-ev2"},
      {sp:"narr", t:"レッスンの舞台裏。渚が、大声の裏の素顔を静かに見せた。"},
      {sp:"nagi", t:"……私、いつも元気な役なんですけど、本当は人見知りなんです。……声を出すのは、自分の弱さへの戦いでもあるんです"},
      {sp:"nagi", t:"先生の前では、その戦いを休めます。……それが、一番の休息なんです"},
    ], confessOk:[
      {sp:"nagi", t:"……！ 声が出ないくらい、嬉しいです。……はい！ 私でよければ、隣に立たせてください"},
      {sp:"narr", t:"水無月渚と、気持ちが通じ合った。新任講師との、弾むような始まりだった。"},
    ], confessNg:[
      {sp:"nagi", t:"……ごめんなさい。今の先生の言葉、まだレッスンの誘いに聞こえます。……本気が澄んだら、また来てください"},
    ]},
  cecilia: {title:"セリーナ・グレース", flirt:[
      [{sp:"cecilia", t:"オンライン講座の新しい回、公開しました。……先生の護衛の映像、教材の参考にしています"}],
      [{sp:"cecilia", t:"ショート動画は量産が命です。……でも、中身のない量産はしません。それが私の線引きです"}],
      [{sp:"cecilia", t:"海外の受講生から、先生の試合の質問がよく来ます。……『50代の現役』の需要は、世界中にあります"}],
      [{sp:"narr", t:"セリーナに、収録用の高品質なマイクカバーを贈った。オンライン講座の販売者への、実用品だ。"},
       {sp:"cecilia", t:"……！ 収録の質が上がる品です。……先生、私の『届ける仕事』を、ちゃんと見ててくれたんですね"}],
    ], ev1:[
      {ep:"cecilia-ev1"},
      {sp:"narr", t:"オンライン講座の収録スタジオ。セリーナの指導は、画面越しでも正確で、温かかった。"},
      {sp:"cecilia", t:"護身は、道場に来られる人だけのものじゃありません。……画面の向こうの、世界中の女性に届けるのが私の仕事です"},
      {sp:"cecilia", t:"先生の戦いは、その教材の最高峰です。……だから、近くで学びたいんです"},
    ], dateIntro:[
      {sp:"narr", t:"思い切って、セリーナを休日の外出に誘った。"},
      {sp:"cecilia", t:"私を誘うんですか？ 収録じゃなくて、本当に？ ……どこに行くか、楽しみにしてます"},
    ], dateSpots:[
      {label:"海辺のカフェ", good:true, say:[
        {sp:"cecilia", t:"海の見える席、私の国の景色に似ています。……先生とだと、故郷の話も、戦いの話もできますね"},
        {sp:"narr", t:"海風と温かい飲み物の中で、二人の時間はゆっくりと流れた。"},
      ]},
      {label:"賑やかな家電量販店", good:false, say:[
        {sp:"cecilia", t:"収録機材は気になりますけど……今日は、先生ともっとゆっくりしたかったです"},
        {sp:"narr", t:"帰りは静かな海沿いの道を歩いた。セリーナが小さく微笑んだ。"},
      ]},
    ], dateSeason:{
      spring:{label:"桜の公園を散歩", good:true, say:[
        {sp:"cecilia", t:"桜の下の散歩、私の国にはない景色です。……先生と歩くと、日本がもっと好きになります"},
      ]},
      summer:{label:"夏祭りの屋台を回る", good:true, say:[
        {sp:"cecilia", t:"屋台の賑わい、日本の夏の顔ですね。……先生と並ぶと、並ぶ時間まで楽しいです"},
      ]},
      autumn:{label:"紅葉の庭園を訪ねる", good:true, say:[
        {sp:"cecilia", t:"紅葉の庭は、円熟の色です。……先生の50代と、よく似ています"},
      ]},
      winter:{label:"イルミネーションの街", good:true, say:[
        {sp:"cecilia", t:"光の街は、世界中どこでも人を笑顔にします。……隣の人のおかげかもしれません"},
      ]},
    }, dateOutro:[
      {sp:"cecilia", t:"今日は、ありがとうございました。……『講師』ではなく、私として見てくれる時間でした"},
      {sp:"narr", t:"帰り道、セリーナの歩みは軽やかだった。"},
    ], ev2:[
      {ep:"cecilia-ev2"},
      {sp:"narr", t:"海外大会の映像を見ながら語らう部屋。二人だけの静かな時間だった。"},
      {sp:"cecilia", t:"……先生。私の講座の受講生が、一番見たがるのは『50代の現役の日常』なんです。……憧れは、世界共通なんです"},
      {sp:"cecilia", t:"私自身も、その一人です。……憧れの隣に立てる日が来たら、と、ずっと思っていました"},
    ], confessOk:[
      {sp:"cecilia", t:"……！ 言葉が出ません。……はい。私でよければ、隣に立たせてください。世界中の受講生に、自慢します"},
      {sp:"narr", t:"セリーナ・グレースと、気持ちが通じ合った。国際派の講師との、温かい始まりだった。"},
    ], confessNg:[
      {sp:"cecilia", t:"……ごめんなさい。今の先生の言葉は、まだ『教材の依頼』に聞こえます。……本気が澄んだら、また来てください"},
    ]},
});

// ===== 既存システムの第5章対応（カメオ・あるあるは第4章分までを第5章でも発火可能にする） =====
// ※読み込み順の都合（story-ch5.js は story-cameos.js より先に実行され CAMEO_EVENTS が未定義）で、
//   chapters への push は game.js 側（全ファイル読み込み後）で実施する。
