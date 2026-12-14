import { groups } from "./lesson.js";
const [v, r, e, q, t] = groups;
const pick = (pool, list) => list.map((i) => pool[i]);
export const plan = [
  {
    name: "Ghi nhớ và nhắc lại",
    steps: [
      [
        "Từ và cụm từ",
        pick(v, [0, 1, 2, 4, 5, 6, 7, 10, 17, 19]),
        "Nhìn nghĩa, nói cụm tiếng Anh rồi lật thẻ.",
      ],
      [
        "Đặt câu hỏi",
        r.slice(0, 10),
        "Chọn Do you hoặc Are you và nói trọn câu.",
      ],
      [
        "Nghe và nhắc lại",
        pick(r, [0, 1, 4, 8, 9]),
        "Nghe không nhìn chữ, bắt chước cả nhịp câu.",
        "echo",
      ],
      [
        "Kiểm tra nhanh",
        pick(r, [6, 3, 8, 5, 2]),
        "Tự nói lại 5 câu, không dùng gợi ý.",
        "test",
      ],
    ],
  },
  {
    name: "Gợi nhớ và mở rộng",
    steps: [
      [
        "Ôn câu còn chậm",
        pick(r, [0, 1, 4, 6, 9]),
        "Ưu tiên thẻ còn chậm. Nếu chưa đủ, ôn lại câu ngày 1.",
        "weak",
      ],
      [
        "Phản xạ đặt câu",
        r.slice(10, 20),
        "Đặt câu hỏi về thói quen và thời gian rảnh.",
      ],
      ["Mở rộng câu", e.slice(0, 10), "Nói câu gốc rồi thêm từng chi tiết."],
      ["Nghe và đáp", q.slice(0, 5), "Trả lời bằng thông tin thật và hỏi lại."],
    ],
  },
  {
    name: "Nói trong tình huống thật",
    steps: [
      [
        "Ôn tổng hợp",
        [v[18], r[20], r[23], e[14], v[20], r[26], r[28], e[17], v[24], r[29]],
        "Đổi giữa cụm từ, câu hỏi và câu mở rộng.",
      ],
      [
        "Hỏi đáp nhanh",
        q.slice(5, 15),
        "Bắt đầu trả lời trong 5 giây rồi nói thêm một ý.",
      ],
      ["Hội thoại", t.slice(0, 3), "Nghe bạn nói, đáp lại và hỏi tiếp."],
      ["Thử thách nói", [], "Ghi âm hai lần và sửa một điểm.", "challenge"],
    ],
  },
];
export function target(d) {
  return d.steps.reduce((a, [, g]) => a + (g.length || 1), 0);
}
