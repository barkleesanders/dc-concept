// Interface strings only. Page content copied from beta.dc.gov stays in English. Machine-written, not reviewed by a native speaker.
const keys = ["services","report","track","agencies","events","news","about","search","help","concept","note"];
const table = {
  en: ["Services","Report a problem","Track a case","Agencies","Events","News","About","Search services, agencies, news","What do you need today?","Unofficial concept. Not the DC government. Nothing you enter is sent to the District.","Page content is in English."],
  es: ["Servicios","Reportar un problema","Seguir un caso","Agencias","Eventos","Noticias","Acerca de","Buscar servicios, agencias, noticias","¿Qué necesita hoy?","Concepto no oficial. No es el gobierno de DC. Nada de lo que escriba se envía al Distrito.","El contenido de las páginas está en inglés."],
  am: ["አገልግሎቶች","ችግር ሪፖርት ያድርጉ","ጉዳይ ይከታተሉ","ኤጀንሲዎች","ዝግጅቶች","ዜና","ስለ እኛ","አገልግሎቶችን፣ ኤጀንሲዎችን፣ ዜናን ይፈልጉ","ዛሬ ምን ይፈልጋሉ?","ይፋዊ ያልሆነ ንድፍ ነው። የዲሲ መንግሥት አይደለም። የሚያስገቡት ምንም ነገር ወደ ዲስትሪክቱ አይላክም።","የገጾቹ ይዘት በእንግሊዝኛ ነው።"],
  zh: ["服务","报告问题","查询案件","政府机构","活动","新闻","关于","搜索服务、机构、新闻","今天需要什么帮助？","非官方概念网站，并非华盛顿特区政府。您输入的内容不会发送给特区政府。","页面内容为英文。"],
  fr: ["Services","Signaler un problème","Suivre un dossier","Agences","Événements","Actualités","À propos","Rechercher des services, agences, actualités","De quoi avez-vous besoin aujourd’hui ?","Concept non officiel. Ce n’est pas le gouvernement de DC. Rien de ce que vous saisissez n’est envoyé au District.","Le contenu des pages est en anglais."],
  ko: ["서비스","문제 신고","접수 조회","기관","행사","뉴스","소개","서비스, 기관, 뉴스 검색","오늘 무엇이 필요하세요?","비공식 콘셉트 사이트이며 DC 정부가 아닙니다. 입력한 내용은 DC 정부로 전송되지 않습니다.","페이지 내용은 영어입니다."],
  vi: ["Dịch vụ","Báo cáo sự cố","Theo dõi hồ sơ","Cơ quan","Sự kiện","Tin tức","Giới thiệu","Tìm dịch vụ, cơ quan, tin tức","Hôm nay bạn cần gì?","Bản ý tưởng không chính thức. Không phải chính quyền DC. Thông tin bạn nhập không được gửi đến Quận.","Nội dung trang bằng tiếng Anh."],
};
export const names = { en: "English", es: "Español", am: "አማርኛ", zh: "中文", fr: "Français", ko: "한국어", vi: "Tiếng Việt" };
export const strings = Object.fromEntries(Object.entries(table).map(([l, v]) => [l, Object.fromEntries(keys.map((k, i) => [k, v[i]]))]));
