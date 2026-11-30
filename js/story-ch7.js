// 第7章（最終章 70歳）シナリオデータと章ロジック（第171節・v2.55）
// step の書式は story-ch1.js 〜 story-ch6.js と共通。追加ステップ:
// {ch7end:true} … エンディング判定と語り継ぎエピローグの画面へ（本編の結末）
// 最終章の体の変化（設計書1.8）:
// ・戦闘時の体力上限は全章中最低のピーク比60%（game.js の startBattle で章補正）
// ・ケア・休養の回復量は第6章よりさらに低下、試合後の疲労増（game.js で第7章分を上乗せ）
// ・勝ち方は正面の体力勝負ではなく、読み・距離・セコンド作戦・ルール交渉の総合
// 第7章の柱: 濃密シーズン24週／最終戦の相手は久世怜（19歳・総合格闘チャンピオン）に固定／
// 朝倉唯がセコンドと後継者／早乙女楓が弟子世代として挑む／霧島沙耶の記事と音羽響の実況が語り継ぎを作る／
// 結末は ED6種（流派の頂点（純粋）／混合の頂点／ヒール戴冠／道場繁盛／評判失墜・破門／バイト戦士の意地）
// ＋プレイ記録から生成する語り継ぎエピローグ（設計書2.13・企画書第10節）
"use strict";

// ---------- 第7章への遷移 ----------
function startChapter7(){
ensureStateCompat();
S.chapter = 7;
S.chapter7Clear = false;
S.flags.retiredEnding = false;
S.absWeek = 2449; // 70歳・第1週
S.age = 70;
// 章区切りで通常の部位ダメージは回復するが、古傷は残る（第3〜6章と同じ流儀）
const newly = crystallizeOldWounds();
S.dmg = {arm:0, leg:0, core:0, head:0};
applyOldWoundFloor();
if (newly.length) S.flags.ch7IntroOldWound = newly.join("・");
saveGame(false);
startSceneById("ch7_intro");
}

// ---------- エンディング判定（第171節。企画書第10節のED案6種が正） ----------
// 判定材料は既存の記録のみ: 最終戦の勝敗（flags.finalWin）／清名・悪名／純粋度 purity()／
// バイト回数 record.works と借金の履歴 flags.debtTotal 等／弟子数・セミナー回数・所持金。
// 優先順: 破門（悪名過多）→ 優勝時（ヒール戴冠→バイト戦士→純粋→混合）→ 敗北時（道場繁盛）。
// バランス調整（v2.56）: 清名・悪名は1周で数百まで累積する（v2.55実測: 清名706〜772）ため、
// 絶対差ベースの旧条件（悪名−清名>=35／悪名>清名）は到達不能だった。悪名の「比率」で判定する形へ再調整。
// あわせてバイト戦士は「バイト回数25回」だけでは堅実プレイでも該当し全EDを吸収していたため、
// 「バイト100回以上＋セミナー開催15回以下（道場経営に振り切っていない）」を条件に加えた。
function ch7JudgeEnding(){
const r = S.record || {};
const win =!!(S.flags && S.flags.finalWin);
const sei = S.sei || 0, aku = S.aku || 0;
if (aku >= 150 && aku * 2 >= sei) return {id:"hamon", title:"評判失墜 ― 破門", win:win};
if (win){
if (aku >= 100 && aku * 4 >= sei) return {id:"heel", title:"ヒール戴冠", win:win};
if ((r.works || 0) >= 100 && (r.seminars || 0) <= 15 && ((S.flags.debtTotal || 0) >= 200000 || S.flags.nightFlightDone || S.flags.bankruptcyDone))
return {id:"baito", title:"バイト戦士の意地", win:win};
if (purity() >= 65) return {id:"pure", title:"流派の頂点（純粋）", win:win};
return {id:"mixed", title:"混合の頂点", win:win};
}
return {id:"dojo", title:"道場繁盛", win:win};
}
function ch7EndingBody(ed){
const stName = mainStyle()? mainStyle().name: "流派";
const lv = styleLv(S.mainStyle);
const n = S.students.length;
if (ed.id === "pure") return [
"51年間、一つの看板を掘り続けた男が、最後のリングでもその看板を背負って勝った。" + stName + " Lv" + lv + "。純粋度 " + purity() + "%の戦いは、流行も混合も寄せ付けない、時代への回答だった。",
"久世怜は試合後、深く頭を下げた。「全部混ぜた先に、こんな景色があるとは思わなかった」。新時代の王者が、旧時代の深さに敬意を払った瞬間だった。",
"道場の看板は、これからも同じ名前で残る。掘り続けた一つの井戸が、最後に一番深い水へ届いたのだ。",
];
if (ed.id === "mixed") return [
"流派の垣根を越えて全てを混ぜた戦いが、19歳の王者を退けた。純粋度 " + purity() + "%。最強論争に突きつけられた答えは、「答えは一つじゃない」という、51年分の証明だった。",
"久世怜は笑って言った。「俺のやり方の、51年後の姿を見た気がする」。混ぜる者の系譜は、世代を越えて繋がった。",
"道場には、流派を問わない門下が集まり続ける。混合の頂点は、一つの流派ではなく、一つの時代そのものだった。",
];
if (ed.id === "heel") return [
"悪名を冠にしたまま、最後の王座を掴んだ。ブーイングと歓声の渦の中で、70歳のヒールは静かに笑った。清名 " + S.sei + " に対して悪名 " + S.aku + "。嫌われ方の格が、そのまま戴冠の重さになった。",
"久世怜は言った。「正々堂々だけが戦いじゃないって、体で教わった」。若い王者の言葉が、ヒールの戦い方に一つの市民権を与えた。",
"賛否は割れ続ける。だが、割れ続けること自体が、この男の名声の形だった。",
];
if (ed.id === "baito") return [
"バイトに明け暮れ、借金に追われ、それでもリングに立ち続けた男が、最後に王座を掴んだ。バイト " + (S.record.works || 0) + "回。金の谷を這い上がった者だけが見せる、意地の優勝だった。",
"久世怜は試合後、しばらく言葉を探していた。「……条件が全部不利なのに、勝ち方が一番クレバーだった」。若い王者の率直な敬意が、何よりの勲章だった。",
"かつてのバイト先の人々が、道場に花を届けた。下積みの日々は、無駄ではなかった。いや、下積みの日々こそが、この男の流派だったのかもしれない。",
];
if (ed.id === "hamon") return [
"悪名は、最後に看板そのものを焼いた。清名 " + S.sei + " に対して悪名 " + S.aku + "。純粋派の師匠筋から届いた絶縁の知らせは短く、「これ以上、名を汚すな」とだけあった。",
"道場の看板は下ろされた。だが、戦いの記録まで消えるわけではない。CLASHの古いスレッドでは今も、賛否両論のまま、この男の名が掘り返され続けている。",
"勝っても負けても、行き着く先は同じだったのかもしれない。悪名で積み上げた51年は、悪名のまま幕を閉じた。それもまた、一つの年代記の終わり方だった。",
];
const rich = n >= 6 || (S.record.seminars || 0) >= 20 || S.money >= 2000000;
if (rich) return [
"最終戦の勝敗は、道場の行く末を決めなかった。門下 " + n + "人、セミナー " + (S.record.seminars || 0) + "回。リングの外で積み上げたものが、道場という城を支えていた。",
"久世怜との一戦は語り草になり、入門希望者はむしろ増えた。「70歳まで戦った師のいる道場」は、それだけで一つの看板だった。",
"勝ち負けの先にある勝ち。道場繁盛――経営者としての勝利が、格闘家としての51年を静かに受け止めた。",
];
return [
"最終戦は敗れた。だが、道場の灯は消えなかった。門下 " + n + "人が残り、細く長く、稽古の音は続いていく。",
"大勝ちも大負けもしなかった。けれど、51年間続いた場所が明日も開いていること。それ自体が、この年代記の静かな勝利だった。",
"久世怜は去り際に言った。「先生の道場、いい空気でした」。勝敗の表には載らない一行が、胸に残った。",
];
}
// ---------- 語り継ぎエピローグ（設計書2.13: プレイ記録から生成するCLASHスレッド） ----------
function ch7EpiloguePosts(){
const r = S.record;
const posts = [];
const result = S.flags.finalWin? "70歳の挑戦者は、19歳の王者を退けた": "70歳の挑戦は、19歳の王者の前に敗れた";
posts.push({who:"霧島 沙耶（スポーツジャーナリスト）", text:"" + result + "。だが、この試合の本当の記録は勝敗表の外にある。反則 " + r.fouls + "回、バイト " + r.works + "回、大会優勝 " + r.cups + "回、天下一武道会 優勝" + (r.tenkaTitles || 0) + "回。数字の並びが、そのまま一人の男の51年だ"});
posts.push({who:"音羽 響（実況）", text:"実況席から見た最後の試合は、静かでした。若い王者の速さと、70歳の読み。世代という言葉では括れない、時間そのものの衝突でした"});
posts.push({who:"蒼木 真也", text: S.flags.finalWin? "51年かけて一つの問いに答え続けた男と、19歳で全部を手にした男。勝敗は付いたが、問いの深さでは最初から勝負になっていなかった": "負けは負けだ。だが、70歳でそのリングに立ったという事実は、勝敗表のどんな数字よりも長く残る。立つこと自体が一つの答えだった"});
if ((r.fouls || 0) >= 15) posts.push({who:"古参ファン", text:"反則 " + r.fouls + "回の男だった。それでも人はこの男を語り継ぐ。清さだけでは、年代記は書けない"});
if ((r.anki || 0) >= 1) posts.push({who:"古参ファン", text:"暗器を使ったという噂は、今も界隈の夜話に残っている。真相を知る者は、もう語らない"});
if ((r.works || 0) >= 20) posts.push({who:"ミラ", text:"Tier表の最終更新。この人のランクは最後まで固定できなかった。バイト " + r.works + "回しながら頂点を争う人を、表の枠に収める方が無理だったの"});
if ((r.tenkaTitles || 0) >= 1) posts.push({who:"大会ファン", text:"天下一武道会の優勝" + r.tenkaTitles + "回も、この人の勲章の一つ。年末の風物詩として、若い世代にも語られている"});
if (S.flags.uraKing6 || S.flags.uraKingStay6) posts.push({who:"裏の古参", text:"表の顔しか知らない連中には分からない。あの人の『もう一つの顔』を、俺たちは忘れない"});
if ((S.life && S.life.children) || 0) posts.push({who:"門下の一人", text:"先生の子が道場に顔を出すようになった。年代記は、血の形でも続いていく"});
if (S.students.length >= 10) posts.push({who:"門下の一人", text:"門下は " + S.students.length + "人。先生の戦いは終わっても、先生の道場の戦いは、俺たちが引き継ぐ"});
posts.push({who:"CLASH民", text:"この人の二つ名は『" + nickname() + "』。51年の年代記は、ここに完結する。――次の伝説が始まるのは、また別の誰かの19歳からだ"});
return posts;
}
function chapter7EndingScreen(){
UI.screen = "end"; S.chapter7Clear = true; S.chapter = 7; hud();
const ed = ch7JudgeEnding();
S.flags.endingId = ed.id;
const r = S.record;
const ow = oldWounds(); const owNames = {arm:"腕", leg:"脚", core:"体幹", head:"頭"};
const owList = Object.keys(ow).filter(p => ow[p] > 0).map(p => owNames[p]).join("・");
let family = "";
if (S.life && S.life.spouse && CAST_BY_ID[S.life.spouse]){
family = '<div class="stext">' + marriageAfterText(S.life.spouse) + "</div>";
} else if (S.partner && CAST_BY_ID[S.partner]){
family = '<div class="stext">リングの外では、' + CAST_BY_ID[S.partner].name + 'と共に歩む日々が続いていく。結婚という形は選ばなかったが、51年の戦いを見届けた人との時間は、これからも静かに積み重なっていく。</div>';
} else {
family = '<div class="stext">共に歩む相手は、いなかった。それでも年代記は完結した。戦いと道場と門下たち――一人の男の51年は、誰かと比べるためのものではなかった。</div>';
}
const posts = ch7EpiloguePosts().map(p => '<div class="stext">【' + p.who + "】" + p.text + "</div>").join("");
$("main").innerHTML = '<div class="endcard"><h2>エンディング ― ' + ed.title + "</h2>" +
ch7EndingBody(ed).map(t => '<div class="stext">' + t + "</div>").join("") +
family +
'<div class="stext">記録：試合 ' + r.matches + "戦 " + r.wins + "勝（最高" + (r.bestWinStreak || 0) + "連勝）／ 反則 " + r.fouls + "回 ／ 暗器 " + (r.anki || 0) + "回 ／ バイト " + r.works + "回 ／ セミナー " + r.seminars + "回 ／ 論争 " + r.debateWins + "勝 ／ 大会優勝 " + r.cups + "回 ／ 天下一武道会 優勝" + (r.tenkaTitles || 0) + "回・出場" + (r.tenkaIn || 0) + "回" + lifeRecordText() + (typeof uraRecordText === "function"? uraRecordText(): "") + "</div>" +
'<div class="stext">名声 ' + fameTotal() + "（" + fameRank() + "）／ 清名" + S.sei + "・悪名" + S.aku + " ／ 道場生 " + S.students.length + "人 ／ " + (mainStyle()? mainStyle().name: "") + " Lv" + styleLv(S.mainStyle) + " ／ 純粋度 " + purity() + "% ／ 二つ名『" + nickname() + "』" + (owList? " ／ 古傷：" + owList: "") + "</div>" +
"<h3>語り継ぎ ― CLASHに残された51年</h3>" + posts +
'<div class="stext">異種格闘年代記 ― 完。19歳で師匠に認められた日から51年。あなたの戦いは、語り継がれる側になった。</div>' +
famousScenesHtml() +
'<button class="btn next" data-auto="to-title">タイトルへ戻る</button></div>';
saveGame(false);
$("main").querySelector("[data-auto='to-title']").addEventListener("click", renderTitle);
}

// ---------- 第7章の固定ビート（absWeek） ----------
// 70歳=2449週開始。濃密シーズン24週（設計書1.8）: 実プレイのみで年次スキップは置かない
const BEATS_CH7 = [
{week:2451, id:"ch7_gather"}, {week:2454, id:"ch7_saotome"}, {week:2457, id:"ch7_rules"}, {week:2460, id:"ch7_media"},
{week:2461, id:"ch7_letters"}, {week:2462, id:"ch7_elders"}, {week:2464, id:"ch7_check"}, {week:2466, id:"ch7_second"}, {week:2468, id:"ch7_kuze_meet"},
{week:2469, id:"ch7_documentary"}, {week:2470, id:"ch7_last_train"}, {week:2472, id:"ch7_final"},
];

const STORY_CH7 = {
// ===== 導入：最終章 =====
ch7_intro: {
title: "第7章 最終章 ― 70歳",
steps: [
{ep:"scene-08"},
{sp:"narr", t:"70歳になった。19歳で師匠に認められた日から、51年。体力は全盛期の6割もない。回復は遅く、古傷は朝の挨拶のように疼く。だが、読みの深さだけは、今日も更新されている。"},
{sp:"me", t:"（最終章だ。相手は19歳の総合格闘チャンピオン、久世怜。……19歳の俺と、同じ年だ）"},
{sp:"narr", t:"最終戦の日程は、24週後に決まった。それまでの日々は、集大成の仕上げと、継承の準備と、最後の調整で埋まっていく。門下たちはもう、自分の旅立ちではなく、師の最後の戦いのために集まっていた。"},
{week:true},
],
},
ch7_gather: {
title: "門下の集い ― 後継者会議",
steps: [
{sp:"narr", t:"道場に、世代を超えた門下が集まった。最終戦の先にある道場の形を決める、静かな会議だった。"},
{sp:"asakura", t:"先生。道場のことは、私たちに任せてください。先生は、最後の戦いだけを見てください"},
{sp:"kohinata", t:"護身志望だった私が、今は教える側です。……先生の戦い方、ちゃんと受け継いでいます"},
{sp:"aoki", t:"継承とは、看板を受け取ることではない。問いを受け取ることだ。この道場は、問いごと次の世代へ渡りつつある"},
{choice:[
{label:"後継は門下の総意に委ねる", fx:{studentTrust:4, sei:2}, say:[{sp:"narr", t:"一人の肩から、多くの肩へ。道場の未来の形が、静かに定まった。"}]},
{label:"唯を正式な後継者に指名する", fx:{studentTrust:3, affection:{asakura:4}}, say:[{sp:"asakura", t:"……はい。先生の最後の弟子として、恥ずかしくない継ぎ方をします"}]},
]},
{week:true},
],
},
ch7_saotome: {
title: "弟子世代の挑戦 ― 早乙女楓",
steps: [
{sp:"narr", t:"独立した早乙女楓が、道場に現れた。最終戦の前に、どうしても師と戦っておきたいのだという。"},
{img:"saotome"},
{sp:"saotome", t:"先生。久世怜の前に、私と戦ってください。……私がどれだけ育ったか、先生の体で確かめてほしいんです"},
{sp:"aoki", t:"弟子が師の最終戦の試金石になる。残酷なようで、これ以上の餞別はない"},
{battle:"saotome_test7", win:[
{sp:"narr", t:"楓の全部を受け止め、最後は読みの深さで退けた。世代はまだ、完全には入れ替わらない。"},
{fx:{sei:4, attention:3}},
{week:true},
], lose:[
{sp:"narr", t:"楓に敗れた。育てた弟子に敗れることは、師にとって敗北であり、完成でもあった。"},
{fx:{sei:4, attention:3, flags:{saotomeSurpassed7:true}}},
{week:true},
]},
],
},
ch7_rules: {
title: "ルール交渉 ― 最終戦の条件",
steps: [
{sp:"narr", t:"最終戦のルールをめぐる交渉の場。プロモーターの九条沙織と、レフェリーの三好涼子が同席した。争点は、70歳の体に合わせたラウンド制と、反則の取り扱いだった。"},
{sp:"kujo", t:"興行としては、話題性は申し分ない。あとは、あなたが最後まで立っていられる条件を、どう作るかよ"},
{sp:"miyoshi", t:"レフェリーとして言います。反則は厳密に取ります。年齢への情状は、ルールにはありません"},
{sp:"aoki", t:"ルール交渉も戦いの一部だ。条件を整えることは弱さではない。リングに上がる前に、勝負はもう始まっている"},
{choice:[
{label:"短いラウンド制を勝ち取る", fx:{attention:2, sei:1, flags:{finalShortRounds:true}}, say:[{sp:"narr", t:"ラウンドは短く、インターバルは長く。読みと距離で戦う者への、当然の条件が認められた。"}]},
{label:"通常ルールのまま受けて立つ", fx:{attention:3, aku:1}, say:[{sp:"narr", t:"「70歳への配慮は無用」と言い切った。CLASHでは、その潔さが話題になった。"}]},
]},
{week:true},
],
},
ch7_letters: {
title: "手紙の束",
steps: [
{sp:"narr", t:"道場のポストに、手紙が何通も届くようになった。住所を知る古い知人、現役時代を知らない若いファン、かつての対戦相手の家族。引退が近づいた男への、静かな挨拶だった。"},
{sp:"aoki", t:"手紙の束、読ませてもらいました。『あなたの試合を見て、辞めようと思っていた仕事を続けました』――数字じゃない勲章って、こういうのを言うんでしょうね。"},
{sp:"narr", t:"返事は、一通ずつ書いた。若い頃なら面倒で投げ出していた作業だ。年を取るというのは、こういう手間を惜しまなくなることなのかもしれない。"},
{sp:"hayato", t:"戦ってきた相手、見てくれた人、支えてくれた人。全部ひっくるめて、俺の戦績だ。"},
{fx:{sei:2, attention:2}},
{week:true},
],
},
ch7_media: {
title: "語り継ぎの準備 ― 記事と実況",
steps: [
{sp:"narr", t:"スポーツジャーナリストの霧島沙耶が、51年分の資料を抱えて道場に来た。最終戦の特集記事と、音羽響の実況特番の準備が進んでいた。"},
{sp:"kirishima", t:"私は、あなたの51年を記事にします。勝敗だけじゃない。反則も、バイトも、借金も、全部含めて『年代記』として残す。それが、あなたの戦いの正しい残し方だと思う"},
{sp:"otowa", t:"実況は私が担当します。19歳のデビュー戦の映像、残ってるんですよ。……最終戦の実況で、その声を重ねられたら、最高の仕事になります"},
{sp:"aoki", t:"記録されることは、戦うことの一部になった。記事と実況が、この一戦を『事件』から『歴史』へ変えていく"},
{choice:[
{label:"取材に全面協力する", fx:{attention:3, sei:1}, say:[{sp:"narr", t:"古い映像と記録が、次々に掘り起こされていった。"}]},
{label:"戦いに集中したいと、最小限にする", fx:{sei:2}, say:[{sp:"narr", t:"沙耶は頷いた。「じゃあ、試合そのもので語ってください」"}]},
]},
{week:true},
],
},
ch7_elders: {
title: "見届ける人々 ― 老年組",
steps: [
{sp:"narr", t:"老年組が、道場に顔を揃えた。若い頃に競い、教え合った人々が、70歳の挑戦を見届ける側に回っていた。"},
{sp:"lihua", t:"わたくしも、もう長く現役ではありません。……ですが、あなたが立つ姿を見ることは、わたくしたち全員の励みです"},
{sp:"zhiqiang", t:"ほほほ。70歳で王者と戦う男が、儂の知り合いにいるとはな。自慢話の種が増えたわい"},
{sp:"shiroma", t:"体の操作で、相手の力を奪う。……あなたの読みは、わたくしの言う『捕り手』に近い。最後まで、自分らしく戦いなさい"},
{choice:[
{label:"老師たちと静かな手合わせをする", fx:{sei:2, expMain:6}, say:[{sp:"narr", t:"力の抜けた、静かな手合わせ。そこには51年分の敬意が詰まっていた。"}]},
{label:"見届けてもらえることへの礼を述べる", fx:{sei:2, studentTrust:2}, say:[{sp:"narr", t:"「必ず、いい戦いを見せます」。短い約束が、その場を静かに締めた。"}]},
]},
{week:true},
],
},
ch7_check: {
title: "最終判断 ― 白石遥のチェック",
steps: [
{sp:"narr", t:"最終戦前の、最後の医師チェック。スポーツドクターの白石遥が、半日をかけて体を調べた。"},
{sp:"shiraishi", t:"正直に言います。70歳の体で、19歳の王者と戦う。医学的には、勧められません。……ですが、あなたの体は『ただの70歳』でもない。条件付きで、許可します"},
{sp:"shiraishi", t:"条件は三つ。異変があれば即座にセコンドが止めること。試合後の検査を必ず受けること。そして――無理の定義を、若い頃のままにしないこと"},
{choice:[
{label:"条件を全て受け入れる", fx:{sei:2, flags:{doctorTerms7:true}}, say:[{sp:"narr", t:"白石はカルテに判を押した。「……行ってらっしゃい。歴史の証人に、させてください」"}]},
{label:"「止めるのは、自分で決める」と告げる", fx:{aku:1, attention:1}, say:[{sp:"shiraishi", t:"……分かりました。では、私は止める側の準備だけは、万全にしておきます"}]},
]},
{week:true},
],
},
ch7_second: {
title: "セコンドと継承 ― 朝倉唯",
steps: [
{sp:"narr", t:"最終戦のセコンドは、最後の弟子・朝倉唯が務める。編成の最終確認を兼ねて、軽い組み手を行った。"},
{img:"asakura"},
{sp:"asakura", t:"先生の癖は、全部頭に入ってます。距離の作り方も、疲れた時の呼吸も。……私の声が届く限り、先生は一人じゃありません"},
{battle:"asakura_spar7", win:[
{sp:"narr", t:"読みの深さは、まだ弟子に譲っていない。唯は悔しそうに、嬉しそうに笑った。"},
{fx:{studentTrust:3, affection:{asakura:3}}},
{week:true},
], lose:[
{sp:"narr", t:"唯に押し切られた。セコンドとしての信頼は、強さの証明とともに深まった。"},
{fx:{studentTrust:3, affection:{asakura:3}}},
{week:true},
]},
],
},
ch7_kuze_meet: {
title: "対面 ― 久世怜",
steps: [
{sp:"narr", t:"前日会見。19歳の総合格闘チャンピオン、久世怜と初めて対面した。流派を持たず、全てを混ぜて王座に就いた、新時代の象徴だった。"},
{img:"kuze"},
{sp:"kuze", t:"先生の試合、全部見ました。19歳のデビュー戦も。……俺が生まれるずっと前から、戦ってたんですね"},
{sp:"kuze", t:"明日は、遠慮しません。それが、51年への敬意だと思うので"},
{sp:"me", t:"（19歳。初段を取ったばかりの頃の俺と、同じ目をしている。……いい目だ）"},
{sp:"aoki", t:"51歳差の対決。世代交代の儀式と見るか、時代への挑戦と見るかで、この試合の意味は変わる。どちらにせよ、明日答えは出る"},
{choice:[
{label:"「いい試合にしよう」と握手する", fx:{sei:2, attention:2}, say:[{sp:"narr", t:"静かな握手が、会見場の空気を引き締めた。"}]},
{label:"「王座は、まだ渡さない」と言い切る", fx:{aku:2, attention:3}, say:[{sp:"kuze", t:"……！ ええ。それでこそ、戦う意味があります"}]},
]},
{week:true},
],
},
ch7_documentary: {
title: "密着、最終回",
steps: [
{sp:"narr", t:"密着ドキュメンタリーの最終回の収録。若い頃から追い続けたカメラが、最後の練習風景を静かに撮る。監督は言った。「デビュー戦の映像と、今日の映像を並べて終わります」"},
{sp:"aoki", t:"並べてみると面白いんですよ。19歳のあなたは速くて、70歳のあなたは――深い。速さは衰えても、深さは増す一方だった。衰え方にも、その人の生き方が出る。"},
{sp:"hayato", t:"衰えたんじゃない。変わったんだ。……いや、正直に言おう。衰えた部分もある。でも、それでも戦える形を、51年かけて作ってきた。それが俺の答えだ。"},
{sp:"narr", t:"カメラが止まった後も、しばらく誰も動かなかった。51年の記録が、ここに閉じられた。残るは、最後の試合だけだ。"},
{fx:{sei:2, attention:3}},
{week:true},
],
},
ch7_last_train: {
title: "最後の稽古",
steps: [
{sp:"narr", t:"最終戦の前夜。道場で、一人静かに体を動かした。型の確認。呼吸。距離のイメージ。51年間、繰り返してきた動きだった。"},
{sp:"narr", t:"稽古の後、師匠・源田巌の位牌の前に座った。もう声は届かない。それでも、報告だけはしておきたかった。"},
{sp:"me", t:"（先生。明日、最後のリングに立ちます。19歳の俺に免許をくれた、あの日から51年。……見ていてください）"},
{sp:"narr", t:"道場を出ると、門下たちが静かに並んでいた。誰も何も言わない。ただ、全員が頭を下げた。"},
{week:true},
],
},
ch7_final: {
title: "最終戦 ― 70歳 vs 19歳",
steps: [
{ep:"kuze-final"},
{sp:"narr", t:"最終戦当日。会場は静まり返っていた。入場する70歳の挑戦者を、割れるような拍手が迎えた。セコンドには朝倉唯。実況席には音羽響。記録席には霧島沙耶。"},
{sp:"otowa", t:"「実況は音羽響です。51年前、19歳でデビューした少年が、70歳になって王者の前に立ちます。……行く末を、最後まで見届けましょう！」"},
{sp:"asakura", t:"先生。私の声が、ずっと届いてます。……行ってください"},
{battle:"kuze_final", win:[
{sp:"narr", t:"ゴングが鳴った。勝敗が、決まった。"},
{fx:{sei:8, attention:8, money:3000000, record:{cups:1, finWins:1}, flags:{finalWin:true}}},
{jump:"ch7_after_win"},
], lose:[
{sp:"narr", t:"ゴングが鳴った。勝敗が、決まった。"},
{fx:{sei:5, attention:6, money:1000000, flags:{finalLose:true}}},
{jump:"ch7_after_lose"},
]},
],
},
ch7_after_win: {
title: "最終戦の後 ― 勝利",
steps: [
{sp:"narr", t:"70歳の挑戦者が、19歳の王者を退けた。会場の天井が落ちるような歓声の中で、久世怜が近づき、深く頭を下げた。"},
{sp:"kuze", t:"完敗です。……でも、俺は知りました。全部混ぜた先に、まだこんな景色があるって。51年後、俺も立っていたいです、こういう場所に"},
{sp:"asakura", t:"先生……！ やりました、先生が、やりました……！"},
{sp:"aoki", t:"伝説とは、過去のものではない。今日、更新されるものだ。70歳の勝利は、その証明になった"},
{sp:"narr", t:"リングの中央で、51年分の時間が静かに重なった。戦いは、ここで終わる。"},
{ch7end:true},
],
},
ch7_after_lose: {
title: "最終戦の後 ― 敗北",
steps: [
{sp:"narr", t:"敗れた。だが、会場からブーイングは一つもなかった。立ち上がる70歳に、観客全員が立って拍手を送っていた。"},
{sp:"kuze", t:"勝ちました。……でも、正直に言います。怖かったです。読みの圧が、最後まで消えなかった。先生は、70歳まで『現役』でした"},
{sp:"asakura", t:"先生、お疲れさまでした。……私、先生の最後の弟子で、本当に良かったです"},
{sp:"aoki", t:"敗北の質というものがある。この一戦は、勝敗表の数字よりも長く語られる種類の敗北だ"},
{sp:"narr", t:"リングを降りる背中を、拍手が送り続けた。戦いは、ここで終わる。"},
{ch7end:true},
],
},
};

// ===== バトル定義（第7章） =====
Object.assign(BATTLES, {
saotome_test7: {title:"最終章の試金石 vs 早乙女楓", enemyName:"早乙女 楓", enemyStyleName:"弟子世代", img:"saotome", hp:185, power:16, mode:"spar", foul:false,
comments:["実況「育ち切った弟子が、師の最終戦の試金石になります！」","「世代交代か、師の意地か」","道場の全員が見守っている"]},
asakura_spar7: {title:"セコンド確認の組み手 vs 朝倉唯", enemyName:"朝倉 唯", enemyStyleName:"ジークンドー", img:"asakura", hp:135, power:13, mode:"spar", foul:false,
comments:["実況「最後の弟子との、静かな組み手です」","「セコンドの信頼は、組み手の中で作られる」","門下全員が見守っている"]},
kuze_final: {title:"最終戦 vs 久世怜", enemyName:"久世 怜", enemyStyleName:"総合格闘技（MMA）", img:"kuze", hp:160, power:14, mode:"match", foul:true, // v2.56: 基礎値を微調整（hp210→160／power17→14）。第7章は年齢係数×0.6・疲労・対策レベルで既に不利が積まれるため、章スケーリングとの合算で全敗になっていた（実測で段階調整）
comments:["実況「70歳の挑戦者と、19歳の王者。51歳差の最終決戦です！」","セコンド（唯）「先生、距離は私が見ています！」","「読みと経験か、若さと総合力か」","観客席は静まり返っている"]},
});

// ===== 第7章の週替わりイベント（共通プール） =====
const CH7_WEEK_EVENTS = [
  {id:"ch7_ev_street_last", category:"street", weight:2, chapters:[7], steps:[
    {sp:"narr", t:"帰り道、駅前で若い選手が絡まれている場面に出くわした。最終戦を控えた身だったが、体は自然に間へ入っていた。"},
    {choice:[
      {label:"静かに場を収め、若者を送り出す", fx:{sei:2, attention:1}, say:[{sp:"narr", t:"「最終戦前の70歳が、また人を守った」。小さな見出しが、地域の紙面を飾った。"}]},
      {label:"唯に任せて見守る", fx:{studentTrust:2}, say:[{sp:"narr", t:"弟子の背中は、もう守る側の背中だった。"}]},
    ]},
  ]},
  {id:"ch7_ev_sns_last", category:"sns", weight:2, chapters:[7], steps:[
    {sp:"narr", t:"CLASHで『70歳の挑戦をどう見るか』のスレッドが伸び続けていた。応援、懐疑、心配。全部が、この一戦への関心の形だった。"},
    {sp:"aoki", t:"賛否が割れるのは、意味がある証拠だ。誰も気にしない挑戦なら、誰も語らない"},
    {choice:[
      {label:"「当日、リングで答えます」とだけ投稿する", fx:{attention:2, sei:1}, say:[{sp:"narr", t:"短い投稿が、大きな反響を呼んだ。"}]},
      {label:"静観し、稽古に戻る", fx:{expMain:3}, say:[{sp:"narr", t:"言葉より先に、体を整える。それが最終章の流儀だった。"}]},
    ]},
  ]},
  {id:"ch7_ev_media_archive", category:"media", weight:2, chapters:[7], minFameRank:2, steps:[
    {sp:"narr", t:"テレビ局から、51年分のアーカイブ映像の提供依頼が届いた。若い頃の自分の映像が、特番で使われるという。"},
    {choice:[
      {label:"全面協力し、若い頃の映像も提供する", fx:{attention:3, money:150000}, say:[{sp:"narr", t:"19歳の自分と70歳の自分が、同じ画面に並ぶ日が来ようとしていた。"}]},
      {label:"今の映像だけでいいと答える", fx:{sei:1}, say:[{sp:"narr", t:"過去は過去。今の戦いを見てほしいと伝えた。"}]},
    ]},
  ]},
  {id:"ch7_ev_dojo_quiet", category:"dojo", weight:2, chapters:[7], minStudents:2, steps:[
    {sp:"narr", t:"稽古のない日、門下たちが自主的に道場の掃除と修繕をしていた。最終戦を迎える場所を、整えておきたいのだという。"},
    {choice:[
      {label:"一緒に掃除をして、昔話をする", fx:{studentTrust:3, sei:1}, say:[{sp:"narr", t:"道場の床の傷の一つ一つに、年代記の1ページがあった。"}]},
      {label:"任せて、体のケアに集中する", fx:{sei:1}, say:[{sp:"narr", t:"任せることは、信頼の形だった。"}]},
    ]},
  ]},
  {id:"ch7_ev_baito_reunion", category:"baito", weight:2, chapters:[7], steps:[
    {sp:"narr", t:"若い頃に世話になったバイト先の人々から、最終戦への寄せ書きが届いた。色紙には、懐かしい名前が並んでいた。"},
    {choice:[
      {label:"一人一人に、礼の連絡をする", fx:{sei:2}, say:[{sp:"narr", t:"下積みの日々の縁が、最後の戦いの支えになっていた。"}]},
      {label:"色紙を道場に飾る", fx:{attention:1, studentTrust:1}, say:[{sp:"narr", t:"門下たちが色紙を見て、師の下積み時代に思いを馳せた。"}]},
    ]},
  ]},
  {id:"ch7_ev_young_fan", category:"sns", weight:2, chapters:[7], steps:[
    {sp:"narr", t:"道場の前で、小さな手紙を握った若いファンが待っていた。「70歳まで戦う先生みたいになりたい」と書かれていた。"},
    {choice:[
      {label:"丁寧に返事を書く", fx:{sei:2, attention:1}, say:[{sp:"narr", t:"手紙の主は、もしかしたら次の年代記の主人公かもしれない。"}]},
      {label:"体験入門に招く", fx:{studentTrust:2}, say:[{sp:"narr", t:"小さな縁が、道場の未来に繋がっていく。"}]},
    ]},
  ]},
  {id:"ch7_ev_body_talk", category:"street", weight:2, chapters:[7], steps:[
    {sp:"narr", t:"治療院の帰り、若い施術者に声をかけられた。「70歳でリングに立つ人の体を、見せてほしい」。古傷だらけの体は、若い世代にとって生きた教材だった。"},
    {choice:[
      {label:"古傷の場所と付き合い方を、惜しみなく教える", fx:{sei:2, attention:1}, say:[{sp:"narr", t:"傷の記録は、隠すものではなく、伝えるものになっていた。"}]},
      {label:"「自分の体で学べ」とだけ言って去る", fx:{aku:1}, say:[{sp:"narr", t:"若者は苦笑した。だが、その言葉もまた教材だった。"}]},
    ]},
  ]},
  {id:"ch7_ev_old_rival_call", category:"sns", weight:2, chapters:[7], steps:[
    {sp:"narr", t:"夜、古い対戦相手から電話があった。現役時代、死闘を繰り広げた相手だ。「最後の試合、見に行く。……負けるなよ」それだけ言って、電話は切れた。"},
    {sp:"aoki", t:"現役時代のライバルが、引退試合の客席に集まる。これも、長く戦った者だけが得られる景色です"},
    {choice:[
      {label:"かけ直して、短く礼を言う", fx:{sei:2}, say:[{sp:"narr", t:"短い通話の向こうで、相手が笑った気がした。"}]},
      {label:"電話には出ず、気持ちだけ受け取る", fx:{sei:1}, say:[{sp:"narr", t:"言葉にしない応援も、確かに届いていた。"}]},
    ]},
  ]},
  {id:"ch7_ev_sponsor_last", category:"media", weight:2, chapters:[7], minFameRank:1, steps:[
    {sp:"narr", t:"地元の企業から、最終戦への協賛の申し出があった。大金ではないが、51年の歩みを見てきた地域からの、静かな後押しだった。"},
    {choice:[
      {label:"ありがたく受け、道場の備品に充てる", fx:{money:100000, sei:1}, say:[{sp:"narr", t:"地域に根ざした道場の、最後の戦いらしい協賛だった。"}]},
      {label:"気持ちだけ受け取り、辞退する", fx:{sei:2}, say:[{sp:"narr", t:"辞退の丁寧さが、かえって評判を呼んだ。"}]},
    ]},
  ]},
  {id:"ch7_ev_night_before_week", category:"dojo", weight:2, chapters:[7], steps:[
    {sp:"narr", t:"最終戦が近づいたある夜、眠れずに道場へ降りた。静まり返った稽古場で、ふと19歳の自分の残像を見た気がした。"},
    {choice:[
      {label:"静かに型を一通り流してから休む", fx:{expMain:4, sei:1}, say:[{sp:"narr", t:"51年分の動きが、体の中で静かに整列した。"}]},
      {label:"無理にでも休養を取る", fx:{sei:1}, say:[{sp:"narr", t:"休むことも、最終調整の一部だった。"}]},
    ]},
  ]},
];
const CH7_STUDENT_DRAMA = [
  {id:"ch7_stu_yui_night", weight:2, chapters:[7], minStudents:1, steps:[
    {sp:"narr", t:"稽古の後、朝倉唯が残って聞いてきた。「先生は、怖くないんですか。……最後の戦いが」"},
    {choice:[
      {label:"「怖さも含めて、51年の全部だ」と答える", fx:{studentTrust:4, affection:{asakura:4}}, say:[{sp:"narr", t:"唯は深く頷いた。セコンドの覚悟が、静かに固まった。"}]},
      {label:"「お前がいるから大丈夫だ」と笑う", fx:{studentTrust:2, affection:{asakura:3}}, say:[{sp:"narr", t:"唯は照れたように笑い、すぐに真剣な顔に戻った。"}]},
    ]},
  ]},
  {id:"ch7_stu_kaede_letter", weight:2, chapters:[7], minStudents:1, steps:[
    {sp:"narr", t:"独立した早乙女楓から、手紙が届いた。最終戦への餞別と、弟子としての礼が、丁寧な字で綴られていた。"},
    {choice:[
      {label:"返事に、継承への期待を書く", fx:{studentTrust:3, sei:1}, say:[{sp:"narr", t:"師弟の手紙は、年代記の大切な1ページになった。"}]},
      {label:"手紙を道場の棚に大切にしまう", fx:{sei:1}, say:[{sp:"narr", t:"言葉は仕舞われ、気持ちだけが残った。"}]},
    ]},
  ]},
  {id:"ch7_stu_young_hope", weight:2, chapters:[7], minStudents:2, steps:[
    {sp:"narr", t:"若い門下の一人が、最終戦の入場で使う横断幕を内緒で作っていた。世代を超えた応援の形だった。"},
    {choice:[
      {label:"ありがたく受け取り、当日掲げてもらう", fx:{studentTrust:3, attention:1}, say:[{sp:"narr", t:"横断幕の文字は、門下全員の寄せ書きだった。"}]},
      {label:"気持ちだけ受け取り、静かに戦いたいと伝える", fx:{sei:1, studentTrust:1}, say:[{sp:"narr", t:"若者は少し残念そうに、けれど誇らしそうに頷いた。"}]},
    ]},
  ]},
  {id:"ch7_stu_video_study", weight:2, chapters:[7], minStudents:1, steps:[
    {sp:"narr", t:"門下たちが、久世怜の試合映像を道場で研究していた。若き王者の速さと圧力に、若い顔が青ざめていく。"},
    {sp:"asakura", t:"速い……。でも、先生。速いだけの相手に、先生が負ける姿は想像できないんです"},
    {choice:[
      {label:"映像研究に加わり、王者の癖を門下と共有する", fx:{studentTrust:3, expMain:2}, say:[{sp:"narr", t:"研究会は、そのまま門下への最高の教材になった。"}]},
      {label:"「当日は俺に任せろ」とだけ言って任せる", fx:{studentTrust:1, sei:1}, say:[{sp:"narr", t:"不安と信頼が、若い顔に同居していた。"}]},
    ]},
  ]},
  {id:"ch7_stu_dojo_future", weight:2, chapters:[7], minStudents:2, steps:[
    {sp:"narr", t:"稽古の合間、門下の年長組が切り出した。「先生の引退後、道場はどうなるんですか」。最終戦の先にある未来の話だった。"},
    {choice:[
      {label:"後継の体制を、その場で門下と決める", fx:{studentTrust:4, sei:1}, say:[{sp:"narr", t:"道場の未来図が、具体的な形を持ち始めた。"}]},
      {label:"「最終戦が終わってから話そう」と先送りする", fx:{studentTrust:1}, say:[{sp:"narr", t:"まずは最後の一戦。それが全員の共通理解だった。"}]},
    ]},
  ]},
];
const CH7_SEASONAL_EVENTS = [
  {id:"ch7_sea_spring_start", category:"seasonal", weight:2, chapters:[7], window:[1,12], steps:[
    {sp:"narr", t:"春。最終章の季節が始まった。道場の窓から見える桜が、19歳の春と同じように咲いていた。"},
    {choice:[
      {label:"門下と花見がてら、静かな稽古をする", fx:{sei:2, studentTrust:2}, say:[{sp:"narr", t:"51回目の春の稽古は、穏やかに始まった。"}]},
      {label:"一人で型の確認に集中する", fx:{expMain:4}, say:[{sp:"narr", t:"桜の季節の集中が、読みを一段深くした。"}]},
    ]},
  ]},
  {id:"ch7_sea_summer_peak", category:"seasonal", weight:2, chapters:[7], window:[13,24], steps:[
    {sp:"narr", t:"夏。最終戦が近づく。暑さは70歳の体に堪えたが、調整は医師の条件の範囲で、着実に進んでいた。"},
    {choice:[
      {label:"読みと距離の最終調整に徹する", fx:{expMain:5, sei:1}, say:[{sp:"narr", t:"体力でなく、総合で勝つ。その設計が、形になっていった。"}]},
      {label:"門下との合同稽古で空気を作る", fx:{studentTrust:3, attention:1}, say:[{sp:"narr", t:"道場全体が、最終戦へ向けて一つになっていった。"}]},
    ]},
  ]},
];
