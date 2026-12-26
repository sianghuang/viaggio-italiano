// 音節保留原拼法，重音位置從 1 開始。每個情境對應一張旅行插畫。
const topics = ['餐飲','交通','住宿','景點','常用'];
const words = [
  ['caf-fè',2,'咖啡','ff 要拉長一點，最後的 è 是重音。','Un caffè, per favore.','請給我一杯咖啡。'],
  ['ac-qua',1,'水','cqu 讀成加長的 k 再接 wa。','Acqua naturale o frizzante?','要無氣水還是氣泡水？'],
  ['pa-ne',1,'麵包','a 和 e 都要唸出來，尾音不要吞掉。','Posso avere del pane?','可以給我一些麵包嗎？'],
  ['ge-la-to',2,'義式冰淇淋','g 遇到 e，像英文 jam 開頭的音。','Vorrei un gelato.','我想要一份義式冰淇淋。'],
  ['piz-za',1,'披薩','這裡的 zz 是拉長的 ts 音。','Una pizza da asporto, per favore.','請給我一份披薩外帶。'],
  ['con-to',1,'帳單','c 接 o 時，像英文 k 的音。','Il conto, per favore.','麻煩結帳。'],
  ['vi-no',1,'葡萄酒','上排牙齒輕碰下唇，發出有聲的 v。','Un bicchiere di vino rosso.','一杯紅酒。'],
  ['me-nù',2,'菜單','ù 上的符號告訴你重音在最後。','Posso vedere il menù?','我可以看菜單嗎？'],

  ['tre-no',1,'火車','tr 連著唸，中間別加母音。','È questo il treno per Roma?','這是往羅馬的火車嗎？'],
  ['bi-gliet-to',2,'車票、門票','gli 在這裡合成一個音，舌面貼上顎。','Un biglietto per Firenze, per favore.','請給我一張去佛羅倫斯的票。'],
  ['bi-na-rio',2,'股道、月台','rio 在這裡合成一個音節。','Da quale binario parte il treno?','火車從哪個月台出發？'],
  ['sta-zio-ne',2,'車站','zio 在這裡讀作 tsyo，合成一拍。','Dov’è la stazione?','車站在哪裡？'],
  ['u-sci-ta',2,'出口','sci 像英文 shee 的音。','Dov’è l’uscita?','出口在哪裡？'],
  ['fer-ma-ta',2,'停靠站','中間的 ma 稍微拉長、唸重一點。','Qual è la prossima fermata?','下一站是哪一站？'],
  ['ri-tar-do',2,'誤點、延遲','tar 的 r 收在這一拍，再接 do。','Il treno è in ritardo.','火車誤點了。'],
  ['an-da-ta',2,'去程','an 的 n 要唸出來，再接 da。','Solo andata, grazie.','單程就好，謝謝。'],

  ['ca-me-ra',1,'房間','重音在第一拍 ca，後兩拍輕帶過。','Avete una camera libera?','你們有空房嗎？'],
  ['chia-ve',1,'鑰匙','ch 讀 k，chia 連起來像 kya。','La chiave, per favore.','麻煩給我鑰匙。'],
  ['ba-gno',1,'洗手間、浴室','gn 像西班牙文 ñ，舌面貼上顎發鼻音。','Dov’è il bagno?','洗手間在哪裡？'],
  ['va-li-gia',2,'行李箱','gia 裡的 i 讓 g 變軟，不另唸一拍。','Posso lasciare qui la valigia?','行李箱可以寄放在這裡嗎？'],
  ['co-la-zio-ne',3,'早餐','重音在 zio，i 和 o 連起來唸。','La colazione è inclusa?','有含早餐嗎？'],
  ['doc-cia',1,'淋浴','雙 c 要停一下再放開，cia 只佔一拍。','La doccia non funziona.','淋浴設備壞了。'],
  ['not-te',1,'夜晚','唸 tt 時舌尖多停一下。','Solo per una notte.','只住一晚。'],
  ['a-scen-so-re',3,'電梯','sc 接 e 時，開頭像英文 sh。','C’è un ascensore?','有電梯嗎？'],

  ['Ro-ma',1,'羅馬','開頭的 r 用舌尖輕顫。','Vado a Roma.','我要去羅馬。'],
  ['Fi-ren-ze',2,'佛羅倫斯','重音在 ren，這裡的 z 讀 ts。','È la prima volta che vengo a Firenze.','這是我第一次來佛羅倫斯。'],
  ['mu-se-o',2,'博物館','e 和 o 分開唸，重音落在 e。','A che ora apre il museo?','博物館幾點開門？'],
  ['piaz-za',1,'廣場','pia 合成一拍，這裡的 zz 讀長 ts。','Come arrivo in piazza?','請問廣場怎麼走？'],
  ['Duo-mo',1,'主教座堂','uo 連成一拍，Duo 像 dwo。','Come arrivo al Duomo?','主教座堂怎麼走？'],
  ['in-gres-so',2,'入口、入場','gr 一起唸，接著把 ss 的氣流拉長。','È questo l’ingresso?','入口是這裡嗎？'],
  ['gui-da',1,'導遊、指南','gui 這裡的 u 要唸，和 i 連成一拍。','Dov’è la guida?','導遊在哪裡？'],
  ['cu-po-la',1,'圓頂','重音在第一拍 cu，c 讀 k。','Posso salire sulla cupola?','我可以登上圓頂嗎？']
].map(([split,stress,zh,note,example,translation],i)=>({
  split:split.split('-'),it:split.replaceAll('-',''),stress,zh,note,example,translation,topic:topics[Math.floor(i/8)]
}));

// 句型由固定部分與可替換部分組成，保留每種組合的自然翻譯。
const lessons = [
  ['點餐與購物',[
    ['Vorrei','我想要…','後面直接接想買的東西。un、una 都是「一個」，跟著名詞一起背。',[
      ['un caffè.','我想要一杯咖啡。'],['una pizza.','我想要一份披薩。'],['due biglietti.','我想要兩張票。']]],
    ['Posso','我可以…嗎？','接原形動詞。想問能不能做某件事，就從 Posso 開始。',[
      ['pagare con la carta?','我可以刷卡嗎？'],['avere il menù?','可以給我菜單嗎？'],['provare questo?','我可以試試這個嗎？']]],
    ['Quanto costa','…多少錢？','問一樣東西用 costa。問多樣東西，把 costa 換成 costano。',[
      ['questo?','這個多少錢？'],['il biglietto?','票多少錢？'],['una notte?','住一晚多少錢？']]]
  ]],
  ['問路與時間',[
    ['Dov’è','…在哪裡？','Dove（哪裡）和 è（是）縮在一起。問單一地點，直接接地名或帶冠詞的名詞。',[
      ['il bagno?','洗手間在哪裡？'],['la stazione?','車站在哪裡？'],['l’ingresso?','入口在哪裡？']]],
    ['C’è','有…嗎？','問附近有沒有某樣東西。問複數改用 Ci sono。',[
      ['una farmacia qui vicino?','附近有藥局嗎？'],['un ascensore?','有電梯嗎？'],['un tavolo per due?','有兩人桌嗎？']]],
    ['A che ora','幾點…？','後面接動作，再說是誰或什麼東西。把動詞跟主詞成對背。',[
      ['parte il treno?','火車幾點開？'],['apre il museo?','博物館幾點開門？'],['chiude la biglietteria?','售票處幾點關門？']]]
  ]],
  ['報到與求助',[
    ['Ho','我有…','Ho 的 h 不發音。動詞已經表達「我」，開頭可以省略 io。',[
      ['una prenotazione.','我有預訂。'],['un biglietto online.','我有網路買的票。'],['bisogno di aiuto.','我需要幫忙。']]],
    ['Può','可以請您…嗎？','對不熟的人用禮貌的 Può 加原形動詞。自己要做用 Posso，請對方做用 Può。',[
      ['ripetere, per favore?','可以請您再說一次嗎？'],['parlare più lentamente?','可以請您說慢一點嗎？'],['aiutarmi?','可以請您幫我嗎？']]],
    ['Non','不、沒有','把 non 放在動詞前面。Ho 是「我有」，Non ho 就是「我沒有」。',[
      ['capisco.','我聽不懂。'],['parlo italiano.','我不會說義大利文。'],['ho contanti.','我沒有現金。']]]
  ]]
];

// 分隔線劃分可以單獨跟讀的詞組，播放整句時還原空格。
const conversations = [
  ['常用',[
    ['Buongiorno!','您好！','見面'],
    ['Grazie|mille!','非常謝謝您！','道謝'],
    ['Mi|scusi.','不好意思，打擾一下。','開口問路'],
    ['Non|capisco.|Può|ripetere?','我聽不懂，可以請您再說一次嗎？','沒聽清楚'],
    ['Può|parlare|più|lentamente?','可以請您說慢一點嗎？','跟不上語速'],
    ['Parla|inglese?','您會說英文嗎？','換語言'],
    ['Dov’è|il|bagno?','洗手間在哪裡？','找洗手間'],
    ['Mi|può|aiutare?','可以請您幫我嗎？','求助']
  ]],
  ['餐飲',[
    ['Un|tavolo|per|due,|per favore.','麻煩給我們兩人桌。','入座'],
    ['Vorrei|un|caffè|e|un|cornetto.','我想要一杯咖啡和一個義式可頌。','早餐'],
    ['Una|bottiglia|di|acqua|naturale,|per favore.','請給我一瓶無氣礦泉水。','點水'],
    ['Che cosa|mi|consiglia?','您推薦什麼？','請店員推薦'],
    ['Posso|avere|il|conto?','可以幫我結帳嗎？','結帳'],
    ['Posso|pagare|con|la|carta?','我可以刷卡嗎？','付款']
  ]],
  ['交通',[
    ['Dove|posso|comprare|un|biglietto?','哪裡可以買票？','買票'],
    ['Un|biglietto|per|Firenze|Santa Maria Novella,|per favore.','請給我一張到佛羅倫斯新聖母車站的票。','指定車站'],
    ['Da|quale|binario|parte|il|treno|per|Roma?','往羅馬的火車從哪個月台出發？','找月台'],
    ['Questo|treno|ferma|a|Roma Termini?','這班火車有停羅馬特米尼車站嗎？','確認班次'],
    ['Devo|convalidare|il|biglietto?','我需要打票嗎？','上車前'],
    ['Quanto|ritardo|ha|il|treno?','火車誤點多久？','誤點']
  ]],
  ['住宿',[
    ['Ho|una|prenotazione|a nome di|Chen.','我有預訂，登記的姓氏是 Chen。','入住・換成自己的姓氏'],
    ['Posso|lasciare|qui|i|bagagli?','我可以寄放行李嗎？','寄放行李'],
    ['La|colazione|è|inclusa?','房價有含早餐嗎？','早餐'],
    ['Qual è|la|password|del|Wi-Fi?','Wi-Fi 密碼是什麼？','上網'],
    ['Non|c’è|acqua|calda.','沒有熱水。','房間問題'],
    ['A|che|ora|devo|lasciare|la|camera?','我幾點前要退房？','退房']
  ]],
  ['景點',[
    ['Come|arrivo|al|Colosseo?','羅馬競技場怎麼走？','羅馬・問路'],
    ['Dov’è|l’ingresso|per|chi|ha|già|il|biglietto?','已經有票的人要從哪裡入場？','預售票入口'],
    ['Ho|una|prenotazione|per|le|otto|e|un quarto.','我預約了早上八點十五分。','佛羅倫斯・預約報到'],
    ['È|questa|la|fila|per|salire|sulla|cupola?','要登上圓頂是排這一隊嗎？','佛羅倫斯・登頂'],
    ['Dov’è|il|punto|d’incontro|per|la|visita guidata?','導覽集合地點在哪裡？','跟團導覽'],
    ['Posso|fare|una|foto?','我可以拍照嗎？','館內拍照']
  ]]
].flatMap(([topic,rows])=>rows.map(([parts,zh,label])=>({topic,zh,label,parts:parts.split('|'),it:parts.replaceAll('|',' ')})));
