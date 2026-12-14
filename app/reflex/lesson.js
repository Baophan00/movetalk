// Foundation 1 • L01. Source labels describe the target phrase, examples are new.
const rows = (s) =>
  s
    .trim()
    .split("\n")
    .map((line) => line.split("|"));
const vocab = rows(`
làm việc|work|wɝk|I work near here.|Do you work on weekends?
sống|live|lɪv|I live in Da Nang.|Do you live near the office?
thích|like|laɪk|I like quiet cafés.|Do you like your job?
nấu ăn|cook|kʊk|I cook at home.|Do you cook after work?
bận|busy|ˈbɪzi|I'm busy today.|Are you busy right now?
mệt|tired|taɪɚd|I'm tired today.|Are you tired after work?
rảnh|free|fri|I'm free tonight.|Are you free after lunch?
sẵn sàng|ready|ˈrɛdi|I'm ready now.|Are you ready for the meeting?
dậy sớm|wake up early|weɪk ʌp ˈɝli|I wake up early on weekdays.|Do you wake up early for work?
đi ngủ muộn|go to bed late|ɡoʊ tə bɛd leɪt|I go to bed late on Fridays.|Do you go to bed late on work nights?
ăn ngoài|eat out|it aʊt|I eat out on weekends.|Do you eat out with your coworkers?
nấu ăn ở nhà|cook at home|kʊk ət hoʊm|I cook at home every day.|Do you cook at home after work?
sau giờ làm|after work|ˈæftɚ wɝk|I walk home after work.|Are you free after work?
hơi mệt|a little tired|ə ˈlɪtəl taɪɚd|I'm a little tired today.|Are you a little tired after the meeting?
tối nay rảnh|free tonight|fri təˈnaɪt|I'm free tonight.|Are you free tonight?
Còn bạn thì sao?|What about you?|wʌt əˈbaʊt ju|I like tea. What about you?|I work nearby. What about you?
ở gần đây|nearby|ˌnɪrˈbaɪ|I live nearby.|Do you work nearby?
cần nghỉ một chút|need a break|nid ə breɪk|I need a break.|Do you need a break?
có thời gian|have time|hæv taɪm|I have time now.|Do you have time for a quick call?
ở chỗ làm|at work|ət wɝk|I'm still at work.|Are you at work now?
đi uống cà phê|grab a coffee|ɡræb ə ˈkɑfi|Do you want to grab a coffee?|I usually grab a coffee before work.
thức khuya|stay up late|steɪ ʌp leɪt|I stay up late on Saturdays.|Do you stay up late on work nights?
trên đường về nhà|on my way home|ɑn maɪ weɪ hoʊm|I'm on my way home.|I buy groceries on my way home.
nghỉ giải lao|take a break|teɪk ə breɪk|I usually take a break at three.|Do you take a break after lunch?
có hứng đi uống cà phê|up for coffee|ʌp fɚ ˈkɑfi|Are you up for coffee?|Are you up for coffee after work?
`).map(([vi, en, ipa, a, b], i) => ({
  vi,
  en,
  ipa,
  more: [a, b],
  extra: i >= 20,
  hint: en[0] + "…",
}));
const reflex = rows(`
Bạn có làm việc ở đây không?|Do you work here?
Hôm nay bạn có bận không?|Are you busy today?
Bạn có thích trà không?|Do you like tea?
Bạn đang ở nhà à?|Are you at home?
Bạn có cần nghỉ một chút không?|Do you need a break?
Bạn có đói không?|Are you hungry?
Bạn có sống gần đây không?|Do you live near here?
Bạn là giáo viên à?|Are you a teacher?
Bạn có hay đến đây không?|Do you come here often?
Bạn mới đến đây à?|Are you new here?
Bạn có nấu ăn ở nhà không?|Do you cook at home?
Bạn có mệt sau giờ làm không?|Are you tired after work?
Bạn có thích quán cà phê yên tĩnh không?|Do you like quiet cafés?
Chiều nay bạn có rảnh không?|Are you free this afternoon?
Bạn có thời gian bây giờ không?|Do you have time now?
Bạn sẵn sàng chưa?|Are you ready?
Bạn có uống cà phê mỗi sáng không?|Do you drink coffee every morning?
Bạn đang ở chỗ làm à?|Are you at work?
Bạn có thường ăn ngoài không?|Do you often eat out?
Bạn có muốn gặp nhau uống gì đó không?|Do you want to meet for a drink?
Bạn có rảnh cuối tuần này không?|Are you free this weekend?
Bạn có dậy sớm không?|Do you wake up early?
Bạn có đi ngủ muộn không?|Do you go to bed late?
Bạn hơi mệt à?|Are you a little tired?
Bạn có làm việc vào cuối tuần không?|Do you work on weekends?
Bạn có làm việc ở nhà không?|Do you work from home?
Bạn có ở một mình ở nhà không?|Are you home alone?
Bạn có cảm thấy mệt không?|Do you feel tired?
Bạn có sẵn sàng đi chưa?|Are you ready to go?
Bạn có hứng đi uống cà phê sau giờ làm không?|Are you up for coffee after work?
`).map(([vi, en], i) => {
  const act = en.startsWith("Do");
  return {
    vi,
    en,
    hint: act
      ? "Hỏi về hành động, sở thích hoặc nhu cầu."
      : "Hỏi về trạng thái, nghề nghiệp hoặc vị trí.",
    note: act
      ? "Do you + động từ nguyên mẫu? Trả lời với I do hoặc I don’t."
      : "Are you + thông tin mô tả? Trả lời với I am hoặc I’m not.",
    more: [
      act ? "Yes, I do." : "Yes, I am.",
      act ? "No, I don't." : "No, I'm not.",
    ],
    extra: i >= 24,
  };
});
const expand = rows(`
Tôi uống cà phê.|I drink coffee.|mỗi sáng|every morning|ở nhà mỗi sáng|at home every morning
Tôi làm việc.|I work.|gần đây|near here|gần đây vào cuối tuần|near here on weekends
Tôi mệt.|I'm tired.|sau giờ làm|after work|sau giờ làm vào thứ Sáu|after work on Fridays
Tôi rảnh.|I'm free.|sau sáu giờ|after six|sau sáu giờ tối nay|after six tonight
Tôi thích trà.|I like tea.|trà xanh|green tea|trà xanh không đường|green tea without sugar
Tôi ăn ngoài.|I eat out.|với bạn bè|with friends|với bạn bè vào cuối tuần|with friends on weekends
Bạn bận à?|Are you busy?|tối nay|tonight|sau sáu giờ tối nay|after six tonight
Bạn có nấu ăn không?|Do you cook?|ở nhà|at home|ở nhà sau giờ làm|at home after work
Bạn có cần nghỉ một chút không?|Do you need a break?|ngay bây giờ|right now|một lát trước cuộc họp|a short break before the meeting
Bạn sẵn sàng chưa?|Are you ready?|đi|to go|về nhà|to go home
Tôi sống gần đây.|I live nearby.|gần văn phòng|near the office|gần văn phòng cùng em gái|near the office with my younger sister
Tôi không bận.|I'm not busy.|chiều nay|this afternoon|sau ba giờ chiều nay|after three this afternoon
Tôi không làm việc.|I don't work.|vào Chủ nhật|on Sundays|vào sáng Chủ nhật|on Sunday mornings
Bạn có thích cà phê không?|Do you like coffee?|cà phê đá|iced coffee|cà phê đá có sữa|iced coffee with milk
Bạn có thời gian không?|Do you have time?|uống cà phê|for coffee|uống cà phê sau giờ làm|for coffee after work
Tôi thường dậy sớm.|I usually wake up early.|vào các ngày trong tuần|on weekdays|vào các ngày trong tuần để đi làm|on weekdays for work
Tôi học tiếng Anh.|I study English.|ở nhà|at home|ở nhà mỗi tối|at home every evening
Bạn có ăn sáng không?|Do you eat breakfast?|ở nhà|at home|ở nhà trước khi đi làm|at home before work
Bạn đang ở văn phòng à?|Are you at the office?|bây giờ|now|một mình lúc này|alone right now
Tôi đi ngủ muộn.|I go to bed late.|vào thứ Bảy|on Saturdays|vào thứ Sáu và thứ Bảy|on Fridays and Saturdays
`).map(([vi, base, v1, a, v2, b], i) => {
  const make = (x) => {
    let stem = base.slice(0, -1);
    if ([4, 10, 13].includes(i)) stem = stem.split(" ").slice(0, -1).join(" ");
    if (i === 8 && x === b) stem = "Do you need";
    return stem + " " + x + base.slice(-1);
  };
  return {
    vi,
    base,
    steps: [v1, v2],
    en: make(b),
    chain: [base, make(a), make(b)],
    hint: base,
    extra: i >= 10,
  };
});
const quick = rows(`
Do you work near your home?|Yes, I do. I walk to work.|No, I don't. I take the bus.|Do you work nearby?
Are you busy in the morning?|Yes, I am. I teach in the morning.|No, I'm not. I'm free until noon.|Are you free after lunch?
Do you like quiet cafés?|Yes, I do. I like to read there.|No, I don't. I like live music.|Do you come here often?
Are you tired after work?|Yes, I am. I need a break.|No, I'm not. I usually go for a walk.|What about you?
Do you eat out on weekends?|Yes, I do. I eat out with friends.|No, I don't. I cook at home.|Do you like to cook?
Are you free tonight?|Yes, I am. I'm free after six.|No, I'm not. I have class tonight.|Are you free tomorrow?
Do you drink coffee every day?|Yes, I do. I have a cup every morning.|No, I don't. I prefer tea.|Do you like tea?
Are you new here?|Yes, I am. It's my first day.|No, I'm not. I come here every week.|Are you new here too?
Do you live nearby?|Yes, I do. I live across the street.|No, I don't. I live near the beach.|What about you?
Are you ready for class?|Yes, I am. I have my notebook.|No, I'm not. I need a pen.|Do you have an extra pen?
Do you wake up early?|Yes, I do. I get up at six.|No, I don't. I usually sleep in.|Do you get up early too?
Are you hungry now?|Yes, I am. I want a sandwich.|No, I'm not. I just want coffee.|Are you hungry?
Do you need a break?|Yes, I do. I'm a little tired.|No, I don't. I'm fine.|Do you want some water?
Do you work on Saturdays?|Yes, I do. I work until noon.|No, I don't. I spend Saturdays with my family.|Are you free this Saturday?
Are you up for coffee after class?|Yes, I am. I'm free all afternoon.|No, I'm not. I'm busy after class.|Are you free tomorrow morning?
`).map(([q, en, b, c], i) => ({
  q,
  en,
  more: [b, c],
  vi: "Trả lời theo ý bạn, thêm một chi tiết rồi hỏi lại.",
  hint: q,
  extra: i >= 10,
}));

const talk = rows(`
Làm quen ở quán cà phê|Hi, I'm Mai. Are you new here?|Xác nhận và hỏi Mai có hay đến đây không.|Yes, I am. I'm Nam. Do you come here often?|Yes, I do. I work nearby.|Hỏi xem Mai có rảnh sau giờ làm không.|Are you free after work?|Yes, I am. I'm free after six.|Rủ Mai đi uống cà phê.|Do you want to grab a coffee after six?
Ngày đầu đi làm|Hi, I'm Alex. Do you work here too?|Giới thiệu tên và nói bạn mới đến.|Yes, I do. I'm Linh. I'm new here.|Welcome! Are you ready for the meeting?|Nói bạn đã sẵn sàng và hỏi Alex có bận sau họp không.|Yes, I am. Are you busy after the meeting?|No, I'm not. I'm free until noon.|Rủ Alex đi ăn trưa.|Do you want to grab lunch?
Trước giờ học|Hi! Are you here for English class?|Xác nhận và hỏi bạn ấy có mới đến không.|Yes, I am. Are you new here?|Yes, I am. I study at home too.|Hỏi bạn ấy có luyện mỗi ngày không.|Do you practice every day?|Yes, I do. Usually after work.|Nói về bạn và hỏi lịch tối nay.|I practice in the morning. Are you free tonight?
Giờ nghỉ ở văn phòng|Hey, are you busy right now?|Nói bạn bận đến ba giờ.|Yes, I am. I'm busy until three.|Okay. Do you need a break after that?|Đồng ý, nói hơi mệt và hỏi về cà phê.|Yes, I do. I'm a little tired. Do you like coffee?|I do. I like black coffee.|Rủ đi uống cà phê lúc ba giờ.|Are you free for coffee at three?
Hẹn cuối tuần|Are you free this weekend?|Nói bạn rảnh Chủ nhật và hỏi lại.|Yes, I am. I'm free on Sunday. What about you?|I'm free too. Do you like quiet cafés?|Đồng ý và hỏi bạn ấy có sống gần đây không.|Yes, I do. Do you live nearby?|Yes, I do. I live near the park.|Rủ gặp gần công viên.|Do you want to meet near the park?
Sau giờ làm|Are you tired after work?|Nói hơi mệt và hỏi bạn ấy có đói không.|Yes, I'm a little tired. Are you hungry?|Yes, I am. Do you usually cook at home?|Nói thường nấu nhưng tối nay muốn ăn ngoài.|Yes, I do, but I want to eat out tonight.|That sounds good. I like local food.|Hỏi xem bạn ấy có thích mì không.|Do you like noodles?
Gặp hàng xóm|Hi, do you live in this building?|Xác nhận, giới thiệu tên và hỏi lại.|Yes, I do. I'm Anh. What about you?|I live here too. I'm Sam.|Hỏi Sam có làm việc gần đây không.|Do you work nearby?|No, I don't. I work from home.|Nói về công việc của bạn rồi hỏi lịch cuối tuần.|I work nearby. Are you free this weekend?
Buổi sáng ở quán quen|Good morning! Do you want coffee today?|Nói bạn muốn uống trà và hỏi có trà xanh không.|No, thanks. I'd like tea. Do you have green tea?|Yes, we do. Do you want it hot?|Nói bạn muốn trà đá.|No, thanks. I prefer iced tea.|Sure. Are you hungry too?|Nói có và hỏi xem có bánh mì kẹp không.|Yes, I am. Do you have sandwiches?
Tìm bạn luyện nói|Do you practice English after work?|Nói bạn tập buổi sáng và hỏi lại.|No, I don't. I practice in the morning. What about you?|I practice in the evening. Are you free tonight?|Nói bạn rảnh sau bảy giờ.|Yes, I am. I'm free after seven.|Great. I need a speaking partner.|Rủ luyện cùng nhau lúc tám giờ.|Do you want to practice together at eight?
Đổi giờ hẹn|Are you free for lunch today?|Nói trưa nay bận và hỏi lịch chiều.|No, I'm not. Are you free this afternoon?|Yes, I am. I finish work at four.|Rủ gặp lúc năm giờ.|Do you want to meet at five?|Sure. Do you like the café near the office?|Xác nhận và chốt cuộc hẹn.|Yes, I do. See you there at five!
`).map(([title, ...lines], i) => ({ title, lines, extra: i >= 6 }));
const translations = rows(`
Tôi làm việc gần đây.|Bạn có làm việc vào cuối tuần không?
Tôi sống ở Đà Nẵng.|Bạn có sống gần văn phòng không?
Tôi thích những quán cà phê yên tĩnh.|Bạn có thích công việc của mình không?
Tôi nấu ăn ở nhà.|Bạn có nấu ăn sau giờ làm không?
Hôm nay tôi bận.|Bây giờ bạn có bận không?
Hôm nay tôi mệt.|Bạn có mệt sau giờ làm không?
Tối nay tôi rảnh.|Sau bữa trưa bạn có rảnh không?
Tôi sẵn sàng rồi.|Bạn sẵn sàng cho cuộc họp chưa?
Tôi dậy sớm vào các ngày trong tuần.|Bạn có dậy sớm để đi làm không?
Tôi đi ngủ muộn vào thứ Sáu.|Bạn có đi ngủ muộn vào những tối trước ngày đi làm không?
Tôi ăn ngoài vào cuối tuần.|Bạn có đi ăn ngoài với đồng nghiệp không?
Tôi nấu ăn ở nhà mỗi ngày.|Bạn có nấu ăn ở nhà sau giờ làm không?
Tôi đi bộ về nhà sau giờ làm.|Bạn có rảnh sau giờ làm không?
Hôm nay tôi hơi mệt.|Sau cuộc họp bạn có hơi mệt không?
Tối nay tôi rảnh.|Tối nay bạn có rảnh không?
Tôi thích trà. Còn bạn thì sao?|Tôi làm việc gần đây. Còn bạn thì sao?
Tôi sống gần đây.|Bạn có làm việc gần đây không?
Tôi cần nghỉ một chút.|Bạn có cần nghỉ một chút không?
Bây giờ tôi có thời gian.|Bạn có thời gian nói chuyện điện thoại một lát không?
Tôi vẫn ở chỗ làm.|Bây giờ bạn đang ở chỗ làm à?
Bạn muốn đi uống cà phê không?|Tôi thường ghé mua cà phê trước giờ làm.
Tôi thức khuya vào thứ Bảy.|Bạn có thức khuya vào những tối trước ngày đi làm không?
Tôi đang trên đường về nhà.|Tôi mua thực phẩm trên đường về nhà.
Tôi thường nghỉ giải lao lúc ba giờ.|Bạn có nghỉ giải lao sau bữa trưa không?
Bạn có hứng đi uống cà phê không?|Sau giờ làm bạn có muốn đi uống cà phê không?
`);
vocab.forEach((c, i) => (c.translations = translations[i]));
const contrasts = {
  0: ["Are you at work?", "work là hành động, at work là vị trí."],
  1: [
    "Do you have time today?",
    "Hỏi xem người kia có thời gian không. Ý trả lời có hoặc không sẽ đảo lại.",
  ],
  2: [
    "Do you prefer tea?",
    "Dùng prefer khi hỏi người nghe thích trà hơn một lựa chọn khác.",
  ],
  3: ["Are you home?", "Cách hỏi thân mật trong tiếng Anh Mỹ."],
  4: [
    "Do you want to take a break?",
    "Hỏi xem người nghe có muốn nghỉ hay không.",
  ],
  6: ["Do you live nearby?", "Nearby có thể đứng riêng, không thêm here."],
  7: ["Do you teach?", "Hỏi về việc dạy học thay vì tên nghề."],
  11: [
    "Do you feel tired after work?",
    "feel là động từ, tired mô tả trạng thái.",
  ],
  13: [
    "Do you have time this afternoon?",
    "Cả hai câu đều có thể mở đầu một lời hẹn.",
  ],
  16: [
    "Do you have coffee every morning?",
    "Have coffee là cách nói tự nhiên khi nói về việc uống cà phê.",
  ],
  17: [
    "Do you work here?",
    "At work nói về vị trí hiện tại. Work here hỏi về nơi làm việc.",
  ],
  20: [
    "Do you have any plans this weekend?",
    "Hỏi về kế hoạch để tìm hiểu xem người nghe có rảnh.",
  ],
  25: ["Are you at home?", "Ở nhà chưa chắc là đang làm việc tại nhà."],
  27: ["Are you tired?", "Dùng Are với tired và Do với feel."],
  29: [
    "Do you want to grab a coffee after work?",
    "Một cách rủ đi cà phê thân mật.",
  ],
};
for (const [i, v] of Object.entries(contrasts)) reflex[i].contrast = v;

export const groups = [vocab, reflex, expand, quick, talk].map((g, m) =>
  g.map((c, i) => ({ ...c, m, id: m + "-" + i })),
);
export const cards = groups.flat();

const chunks = rows(`
work near here|làm việc gần đây
live in Da Nang|sống ở Đà Nẵng
like quiet cafés|thích quán cà phê yên tĩnh
cook after work|nấu ăn sau giờ làm
Are you busy right now?|Bây giờ bạn có bận không?
I'm tired after work.|Tôi mệt sau giờ làm.
Are you free after lunch?|Sau bữa trưa bạn có rảnh không?
I'm ready for class.|Tôi sẵn sàng vào học rồi.
work nearby|làm việc gần đây
`);
[0, 1, 2, 3, 4, 5, 6, 7, 16].forEach(
  (i, j) => (groups[0][i].chunk = chunks[j]),
);
const accents =
  "work|busy|tea|home|break|hungry|live|teacher|often|new|cook|tired|quiet cafés|free|time|ready|coffee|work|eat out|drink|free|early|late|tired|weekends|home|alone|tired|go|coffee".split(
    "|",
  );
groups[1].forEach((card, i) => (card.stress = accents[i]));
