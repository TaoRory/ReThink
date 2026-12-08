/**
 * The Admission — page copy.
 *
 * Source: the event brief slides (../TheAdmission/Content), then the
 * organisers' feedback of 29/11/2026 (../TheAdmission/Feedbacks), which
 * replaced the summons text, the storyline and the highlights. Vietnamese lines marked "feedback" are verbatim from that file.
 * The English version, and the Vietnamese glosses of the three verdicts, are
 * ours and wait for the owner's check.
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
  /** "{n} phút" — shown only once lib/admission-config.ts has durationMin */
  durationUnit: string;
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
    /** figures shown large */
    facts: { n: string; label: string }[];
    /** the label of the duration figure, added in front once the length is confirmed */
    durationFact: string;
  };

  case: {
    kicker: string;
    heading: string;
    /** the storyline, one entry per court sheet; each entry is its paragraphs */
    steps: { no: string; paras: string[] }[];
    /** stamped on the first sheet */
    stamp: string;
    /** printed on every sheet */
    fileLabel: string;
    sealed: string;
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
    /** rows printed on the ticket */
    priceRow: string;
    stockRow: string;
    stockValue: string;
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
    /** the "tickets left" meter at the top of the sale form */
    seatsTitle: string;
    seatsOf: string;
    seatsLow: string;
    seatsError: string;
    seatsRetry: string;
    school: string;
    comboNote: string;
    /** discount code */
    promoLabel: string;
    promoPlaceholder: string;
    promoApply: string;
    promoRemove: string;
    promoOn: string;
    promoBad: string;
    errPromo: string;
    /** transfer-proof upload on the payment panel */
    proofTitle: string;
    proofLead: string;
    proofChoose: string;
    proofChange: string;
    proofSend: string;
    proofReading: string;
    proofSending: string;
    proofDone: string;
    proofBad: string;
    proofError: string;
    proofNotFound: string;
    proofPreview: string;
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

  /** printed under the ticket */
  disclaimer: { heading: string; items: string[] };

  credits: string;
};

const vi: AdmissionCopy = {
  meta: {
    title: "The Admission — Interactive Social Court",
    description:
      "The Admission — phiên tòa xã hội tương tác do ReThink tổ chức: người tham dự vào vai bồi thẩm đoàn trong một vụ gian lận tuyển sinh đại học.",
  },
  presents: "ReThink presents",
  format: "Interactive Social Court",
  formatAlt: "Phiên tòa xã hội tương tác", // brief
  tentative: "dự kiến",
  durationUnit: "{n} phút",
  ctaTickets: "Mua vé",
  ctaCase: "Mở hồ sơ vụ án",
  scrollCue: "Cuộn để bước vào phiên tòa",
  tba: "Sẽ công bố",

  summons: {
    kicker: "Lệnh triệu tập",
    headingLines: ["Bạn được triệu tập", "làm bồi thẩm đoàn."],
    // feedback, trang 3
    body: "Người tham dự sẽ vào vai bồi thẩm đoàn trong một vụ gian lận tuyển sinh đại học, trực tiếp theo dõi từng lớp tình tiết được hé lộ qua hồ sơ, lời khai và tranh luận tại phiên tòa, trước khi đưa ra phán quyết của riêng mình.",
    cardTitle: "Jury Card",
    cardRows: { format: "Hình thức", duration: "Thời lượng", date: "Ngày", time: "Giờ", venue: "Địa điểm" },
    cardSeat: "Bồi thẩm",
    cardYou: "Bạn",
    // feedback: 5 chặng. "5 lần bỏ phiếu" is from the first brief
    facts: [
      { n: "5", label: "chặng của phiên tòa" },
      { n: "5", label: "lần bỏ phiếu" },
    ],
    durationFact: "phút trong phòng xử",
  },

  case: {
    kicker: "Hồ sơ vụ án",
    heading: "Storyline",
    // feedback, trang 4
    steps: [
      {
        no: "01",
        paras: [
          "Hoàng Mỹ Linh là sinh viên năm nhất với kết quả học tập tốt, hoạt động tích cực và được nhiều người yêu quý. Những tưởng rằng hành trình đại học của một sinh viên xuất sắc như Linh chẳng có gì đáng lo. Cho đến khi một lá đơn tố cáo ẩn danh xuất hiện.",
        ],
      },
      {
        no: "02",
        paras: [
          "Một thành tích điền kinh được ghi trong hồ sơ tuyển sinh của Linh không thể được tìm thấy trong dữ liệu chính thức của giải thành phố. Cuộc kiểm tra sau đó xác nhận điều đáng lo ngại hơn: hồ sơ xét tuyển đại học của Linh đã có thông tin không đúng sự thật.",
        ],
      },
      { no: "03", paras: ["Nhưng một bộ hồ sơ giả chưa thể nói lên toàn bộ câu chuyện."] },
      {
        no: "04",
        paras: [
          "Ai thực sự đứng sau nó? Linh biết những gì? Và để một người có được lợi thế ấy, liệu đã có những ai khác phải trả giá?",
          "Câu trả lời sẽ được hé lộ tại phiên tòa “The Admission”.",
        ],
      },
    ],
    stamp: "Đơn tố cáo ẩn danh",
    fileLabel: "Hồ sơ",
    sealed: "Niêm phong · mở tại phiên tòa",
  },

  highlights: {
    kicker: "Điểm nhấn trải nghiệm",
    // feedback, trang 7
    heading: "Một phiên tòa nhập vai đầy kịch tính, nơi bạn sẽ được trải nghiệm:",
    items: [
      { name: "Live Performance", text: "Theo dõi màn đối chất và tranh luận giữa các bên, lắng nghe lời khai của nhân vật ngay tại phiên tòa." },
      { name: "Evidence Reveal", text: "Từng bước khám phá vụ gian lận tuyển sinh qua hồ sơ bằng chứng được công bố theo từng chặng." },
      { name: "Jury Decision", text: "Vào vai bồi thẩm đoàn, bạn sẽ được trực tiếp biểu quyết và đưa ra phán quyết cuối cùng." },
      { name: "“ReThink” Moment", text: "Một hành trình sẽ khiến bạn phải nhìn lại cả những điều mình từng cho là hiển nhiên." },
    ],
  },

  verdict: {
    kicker: "Phán quyết cuối cùng",
    heading: "Nếu là bồi thẩm, bạn chọn gì?",
    lead: "Chỉ dựa trên những gì bạn vừa đọc. Tại phiên tòa, bằng chứng sẽ được mở theo từng chặng — và có thể khiến bạn đổi ý.",
    options: [
      { key: "A", name: "Expulsion", gloss: "Buộc thôi học" },
      { key: "B", name: "Continued Enrollment + Sanctions", gloss: "Tiếp tục theo học, kèm chế tài" },
      { key: "C", name: "No Sanctions", gloss: "Không xử phạt" },
    ],
    picked: "Bạn đã nghiêng về phương án",
    note: "Lựa chọn này chỉ lưu trên máy của bạn. Phán quyết thật được bồi thẩm đoàn đưa ra tại phiên tòa.",
    cta: "Giữ ghế bồi thẩm",
    ballot: "Phiếu bồi thẩm",
  },

  tickets: {
    kicker: "Vé",
    heading: "Giữ một ghế trong bồi thẩm đoàn",
    soonBadge: "Sắp mở bán",
    soonBody: "Theo dõi trang Facebook của ReThink để biết thời điểm mở bán.",
    priceRow: "Giá vé",
    stockRow: "Số lượng",
    stockValue: "{n} vé",
    follow: "Theo dõi ReThink trên Facebook",
    soldout: "Đã hết vé",
    closed: "Đã đóng bán vé",
    admit: "Admit one",
    juror: "Bồi thẩm",
    tierLegend: "Hạng vé",
    left: "Còn {n} vé",
    leftLoading: "Đang kiểm tra số vé…",
    tierSoldout: "Hết vé",
    seatsTitle: "Số vé còn lại",
    seatsOf: "/ {total} vé",
    seatsLow: "Sắp hết vé",
    seatsError: "Chưa lấy được số vé còn lại.",
    seatsRetry: "Thử lại",
    school: "Trường / Đại học",
    comboNote: "Mua từ {n} vé: chỉ {price}/vé",
    promoLabel: "Mã giảm giá",
    promoPlaceholder: "Nhập mã",
    promoApply: "Áp dụng",
    promoRemove: "Bỏ mã",
    promoOn: "Đã áp dụng mã {code}: {price}/vé",
    promoBad: "Mã giảm giá không đúng.",
    errPromo: "Mã giảm giá không còn dùng được. Bạn bỏ mã rồi đặt lại nhé.",
    proofTitle: "Ảnh chuyển khoản",
    proofLead: "Chuyển khoản xong, tải ảnh chụp màn hình giao dịch lên đây để BTC xác nhận.",
    proofChoose: "Chọn ảnh",
    proofChange: "Chọn ảnh khác",
    proofSend: "Gửi ảnh",
    proofReading: "Đang đọc ảnh…",
    proofSending: "Đang gửi ảnh…",
    proofDone: "BTC đã nhận ảnh chuyển khoản của bạn.",
    proofBad: "Không đọc được ảnh này. Hãy chọn ảnh chụp màn hình (JPG hoặc PNG).",
    proofError: "Chưa gửi được ảnh. Kiểm tra kết nối rồi thử lại.",
    proofNotFound: "Không tìm thấy đơn này (có thể đã bị huỷ). Vui lòng liên hệ BTC.",
    proofPreview: "Ảnh chuyển khoản đã chọn",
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

  // owner, 01/12/2026 — verbatim
  disclaimer: {
    heading: "Lưu ý",
    items: [
      "The Admission là dự án trải nghiệm xã hội độc lập do ReThink thực hiện, không đại diện cho quan điểm của bất kỳ cơ quan pháp luật hay tổ chức giáo dục nào.",
      "The Admission là phiên tòa xã hội giả lập, không định hướng quá nặng nề về mặt pháp lý mà tập trung truyền tải thông điệp xã hội.",
      "Toàn bộ câu chuyện và nhân vật đều được thiết lập hư cấu, hoàn toàn không nhắm tới bất kỳ cá nhân, ngôi trường hay quốc gia nào.",
      "Mọi lập luận và bằng chứng được đưa ra nhằm phản ánh sự đa chiều của vấn đề, không đại diện cho quan điểm của Ban Tổ Chức.",
      "Khán giả tham gia phiên tòa với tâm thế chia sẻ góc nhìn, tư duy và cách nhìn nhận vấn đề, thay vì quá đặt nặng tính chất pháp lý.",
    ],
  },

  credits: "The Admission là sự kiện do ReThink — tổ chức sinh viên của VinUni — tổ chức.",
};

const en: AdmissionCopy = {
  meta: {
    title: "The Admission — Interactive Social Court",
    description:
      "The Admission — an interactive social court by ReThink: participants sit as the jury in a university admissions-fraud case.",
  },
  presents: "ReThink presents",
  format: "Interactive Social Court",
  formatAlt: "",
  tentative: "tentative",
  durationUnit: "{n} minutes",
  ctaTickets: "Get tickets",
  ctaCase: "Open the case file",
  scrollCue: "Scroll to enter the court",
  tba: "To be announced",

  summons: {
    kicker: "Summons",
    headingLines: ["You are called", "to serve on the jury."],
    body: "You will sit on the jury in a university admissions-fraud case, following each layer of the story as it is revealed through files, testimony and argument in court, before reaching your own verdict.",
    cardTitle: "Jury Card",
    cardRows: { format: "Format", duration: "Length", date: "Date", time: "Time", venue: "Venue" },
    cardSeat: "Juror",
    cardYou: "You",
    facts: [
      { n: "5", label: "stages of the trial" },
      { n: "5", label: "votes" },
    ],
    durationFact: "minutes in the courtroom",
  },

  case: {
    kicker: "Case file",
    heading: "Storyline",
    steps: [
      {
        no: "01",
        paras: [
          "Hoàng Mỹ Linh is a first-year student with good grades, active in campus life and well liked. Nothing about the university journey of a student as outstanding as Linh seemed to be a cause for worry. Until an anonymous complaint appeared.",
        ],
      },
      {
        no: "02",
        paras: [
          "An athletics achievement listed in Linh's admission file cannot be found in the official records of the city tournament. A later check confirmed something more troubling: Linh's university application contained untrue information.",
        ],
      },
      { no: "03", paras: ["But a falsified file cannot tell the whole story."] },
      {
        no: "04",
        paras: [
          "Who is really behind it? What did Linh know? And for one person to gain that advantage, did someone else have to pay the price?",
          "The answers will be revealed at the trial, “The Admission”.",
        ],
      },
    ],
    stamp: "Anonymous complaint",
    fileLabel: "File",
    sealed: "Sealed · opened in court",
  },

  highlights: {
    kicker: "What you'll experience",
    heading: "A gripping, immersive trial where you will experience:",
    items: [
      { name: "Live Performance", text: "Watch the sides confront and argue with each other, and hear the characters testify right there in court." },
      { name: "Evidence Reveal", text: "Uncover the admissions fraud step by step through evidence files released stage by stage." },
      { name: "Jury Decision", text: "As a member of the jury, you vote in person and deliver the final verdict." },
      { name: "“ReThink” Moment", text: "A journey that will make you look again even at the things you once took for granted." },
    ],
  },

  verdict: {
    kicker: "The final judgment",
    heading: "If you were on the jury, what would you decide?",
    lead: "Based only on what you have just read. In court, evidence is opened stage by stage — and may change your mind.",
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
    soonBody: "Follow ReThink on Facebook to hear when sales open.",
    priceRow: "Price",
    stockRow: "Quantity",
    stockValue: "{n} tickets",
    follow: "Follow ReThink on Facebook",
    soldout: "Sold out",
    closed: "Sales closed",
    admit: "Admit one",
    juror: "Juror",
    tierLegend: "Ticket type",
    left: "{n} tickets left",
    leftLoading: "Checking tickets…",
    tierSoldout: "Sold out",
    seatsTitle: "Tickets left",
    seatsOf: "/ {total} tickets",
    seatsLow: "Almost sold out",
    seatsError: "Couldn't load the number of tickets left.",
    seatsRetry: "Try again",
    school: "School / University",
    comboNote: "{n} tickets or more: {price} each",
    promoLabel: "Discount code",
    promoPlaceholder: "Enter code",
    promoApply: "Apply",
    promoRemove: "Remove",
    promoOn: "Code {code} applied: {price} per ticket",
    promoBad: "That discount code is not valid.",
    errPromo: "This discount code can no longer be used. Remove it and order again.",
    proofTitle: "Proof of transfer",
    proofLead: "Once you have paid, upload a screenshot of the transfer so the organisers can confirm it.",
    proofChoose: "Choose image",
    proofChange: "Choose another",
    proofSend: "Send image",
    proofReading: "Reading the image…",
    proofSending: "Sending…",
    proofDone: "The organisers have received your proof of transfer.",
    proofBad: "That image couldn't be read. Please choose a screenshot (JPG or PNG).",
    proofError: "The image didn't go through. Check your connection and try again.",
    proofNotFound: "This order wasn't found (it may have been cancelled). Please contact the organisers.",
    proofPreview: "The transfer screenshot you chose",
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

  disclaimer: {
    heading: "Disclaimer",
    items: [
      "The Admission is an independent social-experience project by ReThink and does not represent the views of any legal authority or educational institution.",
      "The Admission is a simulated social court. It does not lean heavily on the legal side; it focuses on conveying a social message.",
      "The whole story and all characters are fictional and are not aimed at any individual, school or country.",
      "All arguments and evidence presented are meant to reflect the many sides of the issue and do not represent the views of the organisers.",
      "Audience members take part in the trial to share their perspectives, their thinking and how they see the issue, rather than to dwell on its legal nature.",
    ],
  },

  credits: "The Admission is organised by ReThink, a VinUniversity student organisation.",
};

export const admission = { vi, en };
