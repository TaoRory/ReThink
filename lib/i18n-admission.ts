/**
 * The Admission — page copy.
 *
 * Source: the event brief slides (../TheAdmission/Content). Vietnamese lines
 * marked "brief" are verbatim from there (including its English terms such as
 * "consultant", "recruited athlete"). The English version, and the Vietnamese
 * glosses of the three verdicts, are ours and wait for the owner's check.
 * Facts that are not decided yet (price, venue, time) live in
 * lib/admission-config.ts and show as "to be announced".
 */

export type AdmissionCopy = {
  meta: { title: string; description: string };
  presents: string;
  format: string;
  /** the Vietnamese name of the format, shown under the English one (vi only) */
  formatAlt: string;
  tentative: string;
  duration: string;
  ctaTickets: string;
  ctaCase: string;
  scrollCue: string;
  tba: string;

  summons: {
    kicker: string;
    /** the heading, one entry per line (each line rises on its own) */
    headingLines: string[];
    body: string;
    cardTitle: string;
    cardRows: { format: string; duration: string; date: string; time: string; venue: string };
    cardSeat: string;
    /** who the card is made out to: the visitor */
    cardYou: string;
    /** three figures from the brief, shown large */
    facts: { n: string; label: string }[];
  };

  case: {
    kicker: string;
    heading: string;
    lead: string;
    steps: { no: string; title: string; text: string }[];
    stamp: string;
    /** printed on every sheet */
    fileLabel: string;
    sealed: string;
  };

  questions: { kicker: string; items: string[] };

  flow: {
    kicker: string;
    heading: string;
    minutes: string;
    items: { name: string; min: number; text: string }[];
    note: string;
  };

  highlights: { kicker: string; heading: string; items: { name: string; text: string }[] };

  verdict: {
    kicker: string;
    heading: string;
    lead: string;
    options: { key: string; name: string; gloss: string }[];
    picked: string;
    note: string;
    cta: string;
    ballot: string;
  };

  tickets: {
    kicker: string;
    heading: string;
    soonBadge: string;
    soonBody: string;
    follow: string;
    soldout: string;
    closed: string;
    /** printed on the ticket */
    admit: string;
    juror: string;
    /** the open sale */
    tierLegend: string;
    left: string;
    leftLoading: string;
    tierSoldout: string;
    qty: string;
    qtyLess: string;
    qtyMore: string;
    total: string;
    name: string;
    email: string;
    emailHint: string;
    phone: string;
    submit: string;
    sending: string;
    errRequired: string;
    errEmail: string;
    errPhone: string;
    errSoldNow: string;
    errTooMany: string;
    errClosed: string;
    errNetwork: string;
    /** after the order is recorded */
    payTitle: string;
    payLead: string;
    order: string;
    amount: string;
    memo: string;
    bank: string;
    account: string;
    holder: string;
    copy: string;
    copied: string;
    qrAlt: string;
    after: string;
    again: string;
  };

  credits: string;
};

const vi: AdmissionCopy = {
  meta: {
    title: "The Admission — Interactive Social Court",
    description:
      "The Admission — phiên tòa xã hội tương tác 90 phút do ReThink tổ chức: khán giả đóng vai bồi thẩm đoàn, xem xét một vụ gian lận tuyển sinh đại học.",
  },
  presents: "ReThink presents",
  format: "Interactive Social Court",
  formatAlt: "Phiên tòa xã hội tương tác", // brief
  tentative: "dự kiến",
  duration: "90 phút",
  ctaTickets: "Mua vé",
  ctaCase: "Mở hồ sơ vụ án",
  scrollCue: "Cuộn để bước vào phiên toà",
  tba: "Sẽ công bố",

  summons: {
    kicker: "Lệnh triệu tập",
    headingLines: ["Bạn được triệu tập", "làm bồi thẩm đoàn."],
    // brief, "Concept của chương trình"
    body: "Khán giả đóng vai bồi thẩm đoàn, xem xét một vụ gian lận tuyển sinh đại học thông qua các video tái hiện, tài liệu bằng chứng, tranh luận trực tiếp và những lần bỏ phiếu.",
    cardTitle: "Jury Card",
    cardRows: { format: "Hình thức", duration: "Thời lượng", date: "Ngày", time: "Giờ", venue: "Địa điểm" },
    cardSeat: "Bồi thẩm",
    cardYou: "Bạn",
    // brief: 90 phút · chặng 0–6 · "5 lần vote"
    facts: [
      { n: "90", label: "phút trong phòng xử" },
      { n: "7", label: "chặng của phiên toà" },
      { n: "5", label: "lần bỏ phiếu" },
    ],
  },

  case: {
    kicker: "Hồ sơ vụ án",
    heading: "Storyline",
    lead: "Bốn mốc của vụ việc. Phần còn lại — bằng chứng, lời khai, phán quyết — chỉ được mở tại phiên toà.",
    // brief, Storyline
    steps: [
      { no: "01", title: "Good Profile", text: "Linh vốn là một ứng viên cạnh tranh, có thành tích thật." },
      { no: "02", title: "The Scheme", text: "Bố mẹ + consultant + coach tạo athletic route gian lận." },
      { no: "03", title: "Red Flag", text: "Linh biết mình đang được xem như recruited athlete nhưng không quan tâm." },
      { no: "04", title: "One Year Later", text: "Linh học tốt. Cuộc điều tra phát hiện toàn bộ arrangement." },
    ],
    stamp: "Red flag",
    fileLabel: "Hồ sơ",
    sealed: "Niêm phong · mở tại phiên toà",
  },

  questions: {
    kicker: "Câu hỏi của phiên toà",
    // brief, Storyline
    items: [
      "Một người phải chịu trách nhiệm đến đâu cho một lợi thế không công bằng mà họ không trực tiếp tạo ra nhưng trực tiếp hưởng lợi?",
      "Chúng ta đang cố gắng trở nên tốt hơn, hay đang cố gắng trở thành người mà xã hội muốn nhìn thấy?",
    ],
  },

  flow: {
    kicker: "90-minute experience flow",
    heading: "90 phút trong phòng xử",
    minutes: "phút",
    // brief, 90-minute experience flow
    items: [
      { name: "Enter the Court", min: 8, text: "Giới thiệu, phát Jury Card, tuyên thệ" },
      { name: "The Admission", min: 12, text: "Giới thiệu Linh, video 1, phán quyết ban đầu" },
      { name: "The Perfect Profile", min: 10, text: "Hồ sơ được phóng đại, tranh luận" },
      { name: "Behind the Arrangement", min: 12, text: "Công bố gian lận và những người đứng sau" },
      { name: "The Line of Responsibility", min: 15, text: "Video 2, chất vấn Linh, trách nhiệm của sự im lặng" },
      { name: "The Worthy Candidate", min: 15, text: "Năng lực thật, tính công bằng và phán quyết khó" },
      { name: "The Final Judgment", min: 18, text: "Tranh luận cuối, phán quyết, reflection" },
    ],
    note: "Ba hình thức truyền tải chính: video để tái hiện diễn biến, tài liệu để công bố sự thật, tranh luận để khiến khán giả xem xét lại cách hiểu bằng chứng.",
  },

  highlights: {
    kicker: "Điểm nhấn trải nghiệm",
    heading: "Bạn không ngồi xem. Bạn phán xét.",
    // brief, "Các điểm nhấn của trải nghiệm"
    items: [
      { name: "Live Performance", text: "Diễn viên đóng vai MC, Judge, hai bên đại diện và Linh; có phần đối chất trực tiếp." },
      { name: "Evidence Reveal", text: "Bằng chứng được công bố theo từng chặng, tạo ra những mâu thuẫn mới." },
      { name: "Audience Interaction", text: "5 lần vote, Jury Card, Responsibility Ledger, câu hỏi ẩn danh và thảo luận nhóm." },
      { name: "ReThink Moment", text: "Khán giả nhìn lại quá trình phán xét và liên hệ với áp lực thành tích, kỳ vọng xã hội, những lợi thế vô hình." },
    ],
  },

  verdict: {
    kicker: "Phán quyết cuối cùng",
    heading: "Nếu là bồi thẩm, bạn chọn gì?",
    lead: "Chỉ dựa trên bốn mốc ở trên. Tại phiên toà, mỗi chặng sẽ mở thêm bằng chứng — và có thể khiến bạn đổi ý.",
    options: [
      { key: "A", name: "Expulsion", gloss: "Buộc thôi học" },
      { key: "B", name: "Continued Enrollment + Sanctions", gloss: "Tiếp tục theo học, kèm chế tài" },
      { key: "C", name: "No Sanctions", gloss: "Không xử phạt" },
    ],
    picked: "Bạn đã nghiêng về phương án",
    note: "Lựa chọn này chỉ lưu trên máy của bạn. Phán quyết thật được bồi thẩm đoàn đưa ra tại phiên toà.",
    cta: "Giữ ghế bồi thẩm",
    ballot: "Phiếu bồi thẩm",
  },

  tickets: {
    kicker: "Vé",
    heading: "Giữ một ghế trong bồi thẩm đoàn",
    soonBadge: "Sắp mở bán",
    soonBody: "Giá vé, địa điểm và giờ bắt đầu sẽ được công bố khi mở bán. Theo dõi trang Facebook của ReThink để không lỡ đợt đầu tiên.",
    follow: "Theo dõi ReThink trên Facebook",
    soldout: "Đã hết vé",
    closed: "Đã đóng bán vé",
    admit: "Admit one",
    juror: "Bồi thẩm",
    tierLegend: "Hạng vé",
    left: "Còn {n} ghế",
    leftLoading: "Đang kiểm tra số ghế…",
    tierSoldout: "Hết vé",
    qty: "Số vé",
    qtyLess: "Bớt một vé",
    qtyMore: "Thêm một vé",
    total: "Tổng cộng",
    name: "Họ và tên",
    email: "Email",
    emailHint: "Vé sẽ được gửi về địa chỉ này.",
    phone: "Số điện thoại",
    submit: "Đặt vé",
    sending: "Đang giữ ghế…",
    errRequired: "Vui lòng điền mục này.",
    errEmail: "Email chưa đúng định dạng.",
    errPhone: "Số điện thoại Việt Nam chưa đúng (ví dụ 0912 345 678).",
    errSoldNow: "Hạng vé này vừa hết hoặc không còn đủ ghế. Số ghế đã được cập nhật.",
    errTooMany: "Email này đang có đơn chưa thanh toán. Hãy hoàn tất đơn đó trước.",
    errClosed: "Bán vé đang tạm đóng.",
    errNetwork: "Chưa gửi được đơn. Kiểm tra kết nối rồi thử lại.",
    payTitle: "Ghế của bạn đang được giữ",
    payLead: "Chuyển khoản để hoàn tất. Quét mã bằng app ngân hàng: số tiền và nội dung đã được điền sẵn.",
    order: "Mã đơn",
    amount: "Số tiền",
    memo: "Nội dung chuyển khoản",
    bank: "Ngân hàng",
    account: "Số tài khoản",
    holder: "Chủ tài khoản",
    copy: "Chép",
    copied: "Đã chép",
    qrAlt: "Mã VietQR để chuyển khoản cho đơn {order}",
    after: "Giữ nguyên nội dung chuyển khoản để BTC đối soát. Khi BTC xác nhận đã nhận tiền, vé sẽ được gửi tới {email}.",
    again: "Đặt đơn khác",
  },

  credits: "The Admission là sự kiện do ReThink — tổ chức sinh viên của VinUni — tổ chức.",
};

const en: AdmissionCopy = {
  meta: {
    title: "The Admission — Interactive Social Court",
    description:
      "The Admission — a 90-minute interactive social court by ReThink: the audience sits as the jury in a university admissions-fraud case.",
  },
  presents: "ReThink presents",
  format: "Interactive Social Court",
  formatAlt: "",
  tentative: "tentative",
  duration: "90 minutes",
  ctaTickets: "Get tickets",
  ctaCase: "Open the case file",
  scrollCue: "Scroll to enter the court",
  tba: "To be announced",

  summons: {
    kicker: "Summons",
    headingLines: ["You are called", "to serve on the jury."],
    body: "The audience sits as the jury, weighing a university admissions-fraud case through re-enacted videos, documentary evidence, live argument and a series of votes.",
    cardTitle: "Jury Card",
    cardRows: { format: "Format", duration: "Length", date: "Date", time: "Time", venue: "Venue" },
    cardSeat: "Juror",
    cardYou: "You",
    facts: [
      { n: "90", label: "minutes in the courtroom" },
      { n: "7", label: "stages of the trial" },
      { n: "5", label: "votes" },
    ],
  },

  case: {
    kicker: "Case file",
    heading: "Storyline",
    lead: "Four points in the case. Everything else — evidence, testimony, the verdict — is opened only in court.",
    steps: [
      { no: "01", title: "Good Profile", text: "Linh was a competitive applicant with real achievements." },
      { no: "02", title: "The Scheme", text: "Her parents, a consultant and a coach build a fraudulent athletic route." },
      { no: "03", title: "Red Flag", text: "Linh knows she is being presented as a recruited athlete, and doesn't care." },
      { no: "04", title: "One Year Later", text: "Linh is doing well at university. An investigation uncovers the whole arrangement." },
    ],
    stamp: "Red flag",
    fileLabel: "File",
    sealed: "Sealed · opened in court",
  },

  questions: {
    kicker: "The questions before the court",
    items: [
      "How far is a person responsible for an unfair advantage they did not create, but directly benefit from?",
      "Are we trying to become better, or trying to become who society wants to see?",
    ],
  },

  flow: {
    kicker: "90-minute experience flow",
    heading: "90 minutes in the courtroom",
    minutes: "min",
    items: [
      { name: "Enter the Court", min: 8, text: "Introduction, Jury Cards handed out, the oath" },
      { name: "The Admission", min: 12, text: "Meet Linh, video 1, the first verdict" },
      { name: "The Perfect Profile", min: 10, text: "An inflated profile, debated" },
      { name: "Behind the Arrangement", min: 12, text: "The fraud revealed, and the people behind it" },
      { name: "The Line of Responsibility", min: 15, text: "Video 2, Linh questioned, the responsibility of silence" },
      { name: "The Worthy Candidate", min: 15, text: "Real ability, fairness and a hard verdict" },
      { name: "The Final Judgment", min: 18, text: "Closing arguments, the verdict, reflection" },
    ],
    note: "Three ways the story is told: video to re-enact what happened, documents to reveal the facts, and argument to make the audience rethink how they read the evidence.",
  },

  highlights: {
    kicker: "What you'll experience",
    heading: "You don't watch. You judge.",
    items: [
      { name: "Live Performance", text: "Actors play the MC, the Judge, both counsels and Linh, with live cross-examination." },
      { name: "Evidence Reveal", text: "Evidence is released stage by stage, each piece opening new contradictions." },
      { name: "Audience Interaction", text: "5 votes, the Jury Card, the Responsibility Ledger, anonymous questions and group discussion." },
      { name: "ReThink Moment", text: "The audience looks back at how they judged, and connects it to achievement pressure, social expectations and invisible advantages." },
    ],
  },

  verdict: {
    kicker: "The final judgment",
    heading: "If you were on the jury, what would you decide?",
    lead: "Based only on the four points above. In court, every stage opens new evidence — and may change your mind.",
    options: [
      { key: "A", name: "Expulsion", gloss: "" },
      { key: "B", name: "Continued Enrollment + Sanctions", gloss: "" },
      { key: "C", name: "No Sanctions", gloss: "" },
    ],
    picked: "You lean towards option",
    note: "Your choice stays on this device only. The real verdict is reached by the jury in court.",
    cta: "Take a jury seat",
    ballot: "Juror's ballot",
  },

  tickets: {
    kicker: "Tickets",
    heading: "Take a seat on the jury",
    soonBadge: "On sale soon",
    soonBody: "Prices, venue and start time will be announced when sales open. Follow ReThink on Facebook so you don't miss the first round.",
    follow: "Follow ReThink on Facebook",
    soldout: "Sold out",
    closed: "Sales closed",
    admit: "Admit one",
    juror: "Juror",
    tierLegend: "Ticket type",
    left: "{n} seats left",
    leftLoading: "Checking seats…",
    tierSoldout: "Sold out",
    qty: "Tickets",
    qtyLess: "One ticket fewer",
    qtyMore: "One more ticket",
    total: "Total",
    name: "Full name",
    email: "Email",
    emailHint: "Your tickets will be sent here.",
    phone: "Phone number",
    submit: "Book",
    sending: "Holding your seats…",
    errRequired: "Please fill this in.",
    errEmail: "That email doesn't look right.",
    errPhone: "Please enter a Vietnamese phone number (e.g. 0912 345 678).",
    errSoldNow: "This ticket type just sold out or has too few seats left. Seat counts have been updated.",
    errTooMany: "This email already has an unpaid order. Please complete that one first.",
    errClosed: "Ticket sales are paused.",
    errNetwork: "The order didn't go through. Check your connection and try again.",
    payTitle: "Your seats are on hold",
    payLead: "Pay by bank transfer to finish. Scan the code with your banking app: the amount and the transfer note are already filled in.",
    order: "Order",
    amount: "Amount",
    memo: "Transfer note",
    bank: "Bank",
    account: "Account number",
    holder: "Account holder",
    copy: "Copy",
    copied: "Copied",
    qrAlt: "VietQR code to pay for order {order}",
    after: "Keep the transfer note exactly as it is so the organisers can match your payment. Once they confirm it, your tickets will be sent to {email}.",
    again: "Place another order",
  },

  credits: "The Admission is organised by ReThink, a VinUniversity student organisation.",
};

export const admission = { vi, en };
