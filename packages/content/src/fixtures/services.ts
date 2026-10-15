import type { Localized, Service } from '../types'

/** Notice for pages that reference regulations or standards DF18 still has to verify. */
const reviewNote: Localized = {
  id: 'Referensi regulasi dan standar pada halaman ini perlu diverifikasi oleh tim DF18.',
  en: 'Regulatory and standards references on this page are pending verification by DF18.',
}

export const services: Service[] = [
  // ---------------------------------------------------------------------------
  // Cyber Security
  // ---------------------------------------------------------------------------
  {
    pillar: 'cyber-security',
    slug: 'managed-detection-response',
    order: 1,
    icon: 'radar',
    name: {
      id: 'Managed Detection and Response (MDR)',
      en: 'Managed Detection and Response (MDR)',
    },
    headline: {
      id: 'Threat Hunting Proaktif & Respons Cepat',
      en: 'Proactive Threat Hunting & Rapid Response',
    },
    summary: {
      id: 'Pemantauan 24/7, deteksi ancaman tingkat lanjut, dan respons insiden yang cepat — sebagai perpanjangan tim keamanan Anda di endpoint, jaringan, dan cloud.',
      en: '24/7 monitoring, advanced threat detection, and rapid incident response — an extension of your security team across endpoints, network, and cloud.',
    },
    body: [
      {
        id: 'Di tengah lanskap ancaman yang semakin kompleks, memiliki perangkat keamanan saja tidak lagi cukup. Layanan Managed Detection and Response (MDR) kami menghadirkan pemantauan 24/7, deteksi ancaman tingkat lanjut, dan respons insiden yang cepat, sekaligus berperan sebagai perpanjangan dari tim keamanan Anda.',
        en: 'In today’s complex threat landscape, simply having security tools is not enough. Our Managed Detection and Response (MDR) service provides 24/7 monitoring, advanced threat detection, and swift incident response, acting as an extension of your security team.',
      },
      {
        id: 'Kami memadukan teknologi mutakhir dengan keahlian manusia untuk terus memburu ancaman di seluruh endpoint, jaringan, dan lingkungan cloud Anda. Teknologi deteksi menangkap perilaku mencurigakan secara cepat dan otomatis, sementara analis kami menelaah konteksnya, memisahkan ancaman nyata dari alert yang tidak relevan, lalu mengambil tindakan yang tegas.',
        en: 'We combine advanced technology with human expertise to continuously hunt for threats across your endpoints, network, and cloud environments. Detection technology surfaces suspicious behavior at machine speed; our analysts investigate the context, separate real threats from noise, and act decisively.',
      },
      {
        id: 'Seluruh layanan dijalankan dari Security Operations Center DF18 di bawah sistem manajemen keamanan informasi bersertifikat ISO/IEC 27001, serta didukung DF18-CSIRT untuk penanganan insiden yang terkoordinasi. Anda menerima laporan yang jelas dan rekomendasi yang dapat ditindaklanjuti, sehingga postur keamanan Anda terus meningkat — bukan sekadar bertahan.',
        en: 'Every engagement is delivered from DF18’s Security Operations Center, operating under an ISO/IEC 27001-certified information security management system and backed by DF18-CSIRT for coordinated incident handling. You receive clear reporting and practical recommendations, so your security posture keeps improving — not just holding the line.',
      },
    ],
    features: [
      {
        title: { id: 'Pemantauan & Peringatan 24/7', en: '24/7 Monitoring & Alerting' },
        description: {
          id: 'Pengawasan tanpa henti untuk mendeteksi aktivitas mencurigakan dan potensi pembobolan.',
          en: 'Constant vigilance to detect suspicious activities and potential breaches.',
        },
      },
      {
        title: { id: 'Deteksi Ancaman Tingkat Lanjut', en: 'Advanced Threat Detection' },
        description: {
          id: 'Memanfaatkan AI, machine learning, dan analitik perilaku untuk mengidentifikasi serangan yang canggih.',
          en: 'Leveraging AI, machine learning, and behavioral analytics to identify sophisticated attacks.',
        },
      },
      {
        title: { id: 'Threat Hunting Proaktif', en: 'Proactive Threat Hunting' },
        description: {
          id: 'Para ahli kami secara aktif mencari ancaman tersembunyi yang lolos dari kontrol keamanan konvensional.',
          en: 'Our experts actively search for hidden threats that bypass traditional security measures.',
        },
      },
      {
        title: { id: 'Respons Insiden Cepat', en: 'Rapid Incident Response' },
        description: {
          id: 'Tindakan sigap untuk menginvestigasi, membendung, dan memberantas ancaman guna meminimalkan dampak dan downtime.',
          en: 'Swift action to investigate, contain, and eradicate threats, minimizing impact and downtime.',
        },
      },
      {
        title: { id: 'Analisis Akar Masalah', en: 'Root Cause Analysis' },
        description: {
          id: 'Memahami bagaimana dan mengapa suatu insiden terjadi untuk mencegahnya terulang.',
          en: 'Understanding how and why an incident happened to prevent future occurrences.',
        },
      },
      {
        title: { id: 'Panduan Ahli & Pelaporan', en: 'Expert Guidance & Reporting' },
        description: {
          id: 'Wawasan dan rekomendasi berkala untuk terus meningkatkan postur keamanan Anda.',
          en: 'Regular insights and recommendations to continuously improve your security posture.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Deteksi lebih dini terhadap ancaman yang lolos dari kontrol konvensional',
        en: 'Earlier detection of threats that slip past traditional controls',
      },
      {
        id: 'Penanggulangan lebih cepat dan gangguan bisnis yang lebih minim',
        en: 'Faster containment and less business disruption',
      },
      {
        id: 'Cakupan pemantauan sepanjang waktu tanpa harus membangun SOC internal',
        en: 'Round-the-clock coverage without building an in-house SOC',
      },
      {
        id: 'Visibilitas yang jelas di seluruh endpoint, jaringan, dan cloud',
        en: 'Clear visibility across endpoints, network, and cloud',
      },
      {
        id: 'Postur keamanan yang terus membaik dari setiap insiden dan laporan',
        en: 'A security posture that improves with every incident and report',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apa perbedaan MDR dengan layanan keamanan terkelola (MSS) konvensional?',
          en: 'How is MDR different from a traditional managed security service?',
        },
        answer: {
          id: 'Layanan keamanan terkelola konvensional umumnya berfokus pada pengelolaan perangkat dan penerusan alert. MDR melangkah lebih jauh: analis kami secara aktif memburu ancaman, menginvestigasi alert berdasarkan konteksnya, dan mengambil tindakan respons untuk membendung insiden — sehingga Anda menerima hasil nyata, bukan sekadar tumpukan alert.',
          en: 'Traditional managed security services often focus on managing devices and forwarding alerts. MDR goes further: our analysts actively hunt for threats, investigate alerts in context, and take response actions to contain incidents — so you receive outcomes, not just a stream of alerts.',
        },
      },
      {
        question: {
          id: 'Apakah kami harus mengganti perangkat keamanan yang sudah ada?',
          en: 'Do we need to replace our existing security tools?',
        },
        answer: {
          id: 'Tidak selalu. Kami memulai dengan meninjau perangkat dan sumber log yang Anda miliki, lalu mengintegrasikannya sejauh memungkinkan. Jika ditemukan celah, kami merekomendasikan teknologi dari ekosistem mitra kami — termasuk Kaspersky, Splunk, Rapid7, dan CrowdStrike — sesuai dengan lingkungan dan kebutuhan Anda.',
          en: 'Not necessarily. We start by reviewing your current tools and log sources and integrate with them wherever possible. Where gaps exist, we recommend technology from our partner ecosystem — including Kaspersky, Splunk, Rapid7, and CrowdStrike — based on your environment and needs.',
        },
      },
      {
        question: {
          id: 'Apa yang terjadi ketika ancaman terdeteksi?',
          en: 'What happens when a threat is detected?',
        },
        answer: {
          id: 'Analis kami memvalidasi dan melakukan triase atas alert, menginvestigasi cakupannya, lalu memberi tahu tim Anda sesuai jalur eskalasi yang disepakati. Bergantung pada kewenangan yang disepakati, kami dapat langsung mengambil tindakan containment atau memandu tim Anda melakukannya, dilanjutkan dengan analisis akar masalah dan rekomendasi.',
          en: 'Our analysts validate and triage the alert, investigate its scope, and notify your team through the agreed escalation path. Depending on the level of authority agreed with you, we either take containment actions directly or guide your team through them, followed by root cause analysis and recommendations.',
        },
      },
      {
        question: {
          id: 'Lingkungan apa saja yang dapat dipantau?',
          en: 'Which environments can you monitor?',
        },
        answer: {
          id: 'MDR mencakup endpoint, jaringan, dan lingkungan cloud. Cakupan pastinya — termasuk sistem, sumber log, dan platform cloud yang diintegrasikan — ditentukan bersama Anda pada tahap penentuan ruang lingkup.',
          en: 'MDR covers endpoints, network, and cloud environments. The exact coverage — including which systems, log sources, and cloud platforms are onboarded — is defined together with you during scoping.',
        },
      },
      {
        question: {
          id: 'Berapa biaya MDR dan berapa lama proses onboarding-nya?',
          en: 'How much does MDR cost, and how long does onboarding take?',
        },
        answer: {
          id: 'Keduanya bergantung pada ukuran dan kompleksitas lingkungan Anda, jumlah aset dan sumber log, serta tingkat layanan yang dibutuhkan. Hubungi kami untuk sesi penentuan ruang lingkup, dan kami akan menyiapkan proposal yang disesuaikan dengan organisasi Anda.',
          en: 'Both depend on the size and complexity of your environment, the number of assets and log sources, and the service level you need. Contact us for a scoping session and we will prepare a proposal tailored to your organization.',
        },
      },
    ],
  },
  {
    pillar: 'cyber-security',
    slug: 'security-operations-center',
    order: 2,
    icon: 'eye',
    name: {
      id: 'Security Operations Center (SOC)',
      en: 'Security Operations Center (SOC)',
    },
    headline: {
      id: 'Pusat Komando Keamanan yang Didedikasikan untuk Anda',
      en: 'Your Dedicated Security Command Center',
    },
    summary: {
      id: 'Tim analis keamanan khusus, perangkat canggih, dan proses yang matang — kapabilitas SOC kelas enterprise tanpa perlu membangunnya sendiri.',
      en: 'Dedicated security analysts, advanced tooling, and established processes — enterprise-grade SOC capability without building one in-house.',
    },
    body: [
      {
        id: 'Membangun dan memelihara Security Operations Center (SOC) internal membutuhkan sumber daya besar dan pengelolaan yang kompleks. Layanan SOC DF18 menghadirkan solusi yang tangguh dan skalabel, lengkap dengan tim analis keamanan khusus, perangkat canggih, dan proses yang telah teruji untuk mengelola operasi keamanan siber Anda secara efektif.',
        en: 'Building and maintaining an in-house Security Operations Center (SOC) can be resource-intensive and complex. DF18’s SOC services offer a robust and scalable solution, providing a dedicated team of security analysts, advanced tools, and established processes to manage your cybersecurity operations effectively.',
      },
      {
        id: 'Kami menghadirkan kapabilitas SOC kelas enterprise langsung ke organisasi Anda untuk memastikan pengawasan dan perlindungan tanpa jeda. SOC kami beroperasi 24/7 dengan analis yang memegang sertifikasi antara lain Splunk, CEH, dan OPSWAT, serta dijalankan di bawah sistem manajemen keamanan informasi DF18 yang bersertifikat ISO/IEC 27001 — sehingga operasi keamanan Anda tetap konsisten dan dapat diaudit seiring pertumbuhan bisnis.',
        en: 'We bring the power of an enterprise-grade SOC directly to your organization, ensuring constant oversight and protection. Our SOC operates 24/7, staffed by analysts holding certifications including Splunk, CEH, and OPSWAT, and runs under DF18’s ISO/IEC 27001-certified information security management system — keeping your security operations consistent and auditable as your business grows.',
      },
    ],
    features: [
      {
        title: { id: 'Manajemen Keamanan Terpusat', en: 'Centralized Security Management' },
        description: {
          id: 'Satu platform terpadu untuk memantau, menganalisis, dan merespons kejadian keamanan.',
          en: 'A unified platform for monitoring, analyzing, and responding to security events.',
        },
      },
      {
        title: { id: 'Manajemen Log & SIEM', en: 'Log Management & SIEM' },
        description: {
          id: 'Pengumpulan, korelasi, dan analisis log keamanan dari seluruh infrastruktur Anda.',
          en: 'Collection, correlation, and analysis of security logs from across your infrastructure.',
        },
      },
      {
        title: { id: 'Alur Kerja Manajemen Insiden', en: 'Incident Management Workflow' },
        description: {
          id: 'Proses yang ringkas dan terstruktur untuk menangani insiden keamanan sejak terdeteksi hingga tuntas.',
          en: 'Streamlined processes for handling security incidents from detection to resolution.',
        },
      },
      {
        title: { id: 'Integrasi Manajemen Kerentanan', en: 'Vulnerability Management Integration' },
        description: {
          id: 'Identifikasi dan prioritisasi kerentanan pada sistem Anda secara berkelanjutan.',
          en: 'Continuous identification and prioritization of vulnerabilities within your systems.',
        },
      },
      {
        title: { id: 'Dukungan Kepatuhan', en: 'Compliance Support' },
        description: {
          id: 'Membantu pemenuhan persyaratan regulasi melalui pencatatan log dan pelaporan yang komprehensif.',
          en: 'Assistance in meeting regulatory requirements through comprehensive logging and reporting.',
        },
      },
      {
        title: { id: 'Analis Ahli Sesuai Kebutuhan', en: 'Expert Analysts on Demand' },
        description: {
          id: 'Akses ke tim profesional keamanan berkeahlian tinggi tanpa beban rekrutmen internal.',
          en: 'Access to highly skilled security professionals without the overhead of in-house recruitment.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Pengawasan postur keamanan tanpa henti, siang dan malam',
        en: 'Continuous oversight of your security posture, day and night',
      },
      {
        id: 'Terhindar dari biaya dan kompleksitas membangun SOC internal',
        en: 'No need to absorb the cost and complexity of an in-house SOC',
      },
      {
        id: 'Penanganan insiden yang lebih cepat dan konsisten',
        en: 'Faster, more consistent incident handling',
      },
      {
        id: 'Log dan laporan yang siap audit untuk kebutuhan kepatuhan',
        en: 'Audit-ready logs and reports for compliance needs',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apa perbedaan antara layanan SOC dan MDR?',
          en: 'What is the difference between SOC and MDR?',
        },
        answer: {
          id: 'SOC adalah fondasi operasional — orang, proses, dan perangkat yang memantau serta mengelola kejadian keamanan dan log secara terpusat. MDR dibangun di atasnya dengan threat hunting proaktif dan respons langsung terhadap insiden. Banyak organisasi menggabungkan keduanya; kami dapat membantu menentukan kombinasi yang paling sesuai.',
          en: 'The SOC is the operational foundation — the people, processes, and tools that centrally monitor and manage security events and logs. MDR builds on it with proactive threat hunting and hands-on response. Many organizations combine both, and we can help you decide what fits your needs.',
        },
      },
      {
        question: {
          id: 'Apakah SOC DF18 dapat bekerja berdampingan dengan tim IT atau keamanan internal kami?',
          en: 'Can your SOC work alongside our internal IT or security team?',
        },
        answer: {
          id: 'Bisa. Kami menyusun pembagian peran, jalur eskalasi, dan saluran komunikasi bersama Anda, sehingga analis kami melengkapi tim Anda — bukan menggantikannya.',
          en: 'Yes. We define roles, escalation paths, and communication channels together with you, so our analysts complement your team rather than replace it.',
        },
      },
      {
        question: {
          id: 'Sumber log dan sistem apa saja yang dapat diintegrasikan?',
          en: 'Which log sources and systems can be integrated?',
        },
        answer: {
          id: 'Sumber yang umum meliputi firewall, server, endpoint, perangkat jaringan, aplikasi, dan layanan cloud. Integrasi pastinya bergantung pada lingkungan Anda dan dikonfirmasi pada tahap penentuan ruang lingkup — hubungi kami untuk mendiskusikannya.',
          en: 'Typical sources include firewalls, servers, endpoints, network devices, applications, and cloud services. The exact integrations depend on your environment and are confirmed during scoping — contact us to discuss your setup.',
        },
      },
    ],
  },
  {
    pillar: 'cyber-security',
    slug: 'vulnerability-assessment',
    order: 3,
    icon: 'scan-search',
    name: { id: 'Vulnerability Assessment', en: 'Vulnerability Assessment' },
    headline: {
      id: 'Identifikasi, Analisis, dan Prioritaskan Celah Keamanan Anda',
      en: 'Identify, Analyze, and Prioritize Your Security Gaps',
    },
    summary: {
      id: 'Penemuan dan prioritisasi kelemahan secara sistematis di seluruh sistem, aplikasi, dan jaringan Anda — peta jalan perbaikan yang jelas tanpa mengganggu operasional.',
      en: 'Systematic discovery and prioritization of weaknesses across your systems, applications, and networks — a clear remediation roadmap, without disruption.',
    },
    body: [
      {
        id: 'Memahami di mana letak kelemahan Anda adalah langkah pertama untuk membangun pertahanan yang lebih kuat. Layanan Vulnerability Assessment DF18 mengidentifikasi dan mengategorikan kelemahan keamanan pada sistem, aplikasi, dan jaringan Anda secara sistematis.',
        en: 'Understanding where your weaknesses lie is the first step towards building a stronger defense. DF18’s Vulnerability Assessment services systematically identify and categorize security weaknesses in your systems, applications, and networks.',
      },
      {
        id: 'Berbeda dengan penetration testing yang mengeksploitasi kerentanan, vulnerability assessment berfokus pada penemuan dan penentuan prioritas. Hasilnya adalah peta jalan yang jelas untuk meningkatkan postur keamanan tanpa membahayakan sistem Anda — ideal sebagai baseline berkala sekaligus persiapan sebelum pengujian yang lebih mendalam.',
        en: 'Unlike penetration testing, which exploits vulnerabilities, a vulnerability assessment focuses on discovery and prioritization. The result is a clear roadmap for improving your security posture without putting your systems at risk — ideal as a regular baseline and as preparation for deeper testing.',
      },
    ],
    features: [
      {
        title: { id: 'Pemindaian Otomatis & Manual', en: 'Automated & Manual Scanning' },
        description: {
          id: 'Perangkat pemindai yang teruji dipadukan dengan verifikasi manual oleh ahli untuk mengurangi false positive.',
          en: 'Proven scanning tools combined with expert manual verification to reduce false positives.',
        },
      },
      {
        title: { id: 'Cakupan Menyeluruh', en: 'Comprehensive Coverage' },
        description: {
          id: 'Penilaian terhadap perangkat jaringan, server, workstation, aplikasi web, dan aset penting lainnya.',
          en: 'Assessment of network devices, servers, workstations, web applications, and other critical assets.',
        },
      },
      {
        title: { id: 'Identifikasi Kerentanan', en: 'Vulnerability Identification' },
        description: {
          id: 'Deteksi kelemahan yang telah diketahui, kesalahan konfigurasi, dan perangkat lunak yang usang.',
          en: 'Detection of known weaknesses, misconfigurations, and outdated software.',
        },
      },
      {
        title: { id: 'Prioritisasi Risiko', en: 'Risk Prioritization' },
        description: {
          id: 'Temuan diurutkan berdasarkan tingkat keparahan, kemudahan eksploitasi, dan potensi dampak bisnis.',
          en: 'Findings ranked by severity, exploitability, and potential business impact.',
        },
      },
      {
        title: { id: 'Pelaporan Terperinci', en: 'Detailed Reporting' },
        description: {
          id: 'Laporan yang dapat ditindaklanjuti, lengkap dengan langkah perbaikan yang jelas.',
          en: 'Actionable reports with clear, step-by-step remediation guidance.',
        },
      },
      {
        title: { id: 'Asesmen Berkala', en: 'Regular Assessments' },
        description: {
          id: 'Asesmen berkelanjutan untuk mendukung perbaikan terus-menerus dan pemenuhan kepatuhan.',
          en: 'Ongoing assessments that support continuous improvement and compliance.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Gambaran celah keamanan yang lengkap dan terprioritaskan',
        en: 'A complete, prioritized view of your security gaps',
      },
      {
        id: 'Upaya perbaikan terfokus pada area berisiko tertinggi',
        en: 'Remediation effort focused where risk is highest',
      },
      {
        id: 'Pengujian berisiko rendah tanpa eksploitasi pada sistem produksi',
        en: 'Low-risk testing with no exploitation of production systems',
      },
      {
        id: 'Bukti pendukung untuk audit dan program kepatuhan',
        en: 'Evidence to support audits and compliance programs',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah kami sebaiknya memilih vulnerability assessment atau penetration testing?',
          en: 'Should we choose a vulnerability assessment or a penetration test?',
        },
        answer: {
          id: 'Vulnerability assessment memberikan cakupan luas dan daftar kelemahan yang terprioritaskan, sedangkan penetration testing menggali lebih dalam dengan mengeksploitasi kelemahan secara terkendali untuk menunjukkan dampak nyatanya. Banyak organisasi melakukan asesmen secara rutin dan penetration testing secara berkala — kami dapat merekomendasikan kombinasi yang tepat bagi Anda.',
          en: 'A vulnerability assessment gives broad coverage and a prioritized list of weaknesses, while a penetration test goes deeper by exploiting them in a controlled way to show real-world impact. Many organizations run assessments routinely and penetration tests periodically — we can recommend the right combination for you.',
        },
      },
      {
        question: {
          id: 'Apakah asesmen akan mengganggu sistem yang sedang berjalan?',
          en: 'Will the assessment affect our running systems?',
        },
        answer: {
          id: 'Vulnerability assessment dirancang agar berdampak minimal. Kami menyepakati ruang lingkup, jadwal, dan intensitas pemindaian bersama Anda sebelumnya untuk meminimalkan pengaruh terhadap operasional.',
          en: 'Vulnerability assessments are designed to be low-impact. We agree on scope, timing, and scanning intensity with you in advance to minimize any effect on operations.',
        },
      },
      {
        question: {
          id: 'Seberapa sering vulnerability assessment perlu dilakukan?',
          en: 'How often should we run a vulnerability assessment?',
        },
        answer: {
          id: 'Hal ini bergantung pada seberapa sering lingkungan TI Anda berubah serta kewajiban regulasi yang berlaku. Banyak organisasi melakukannya secara rutin dan setelah perubahan signifikan; kami dapat membantu menyusun jadwal yang sesuai dengan profil risiko Anda.',
          en: 'It depends on how often your environment changes and on your regulatory obligations. Many organizations assess routinely and after significant changes; we can help you define a schedule that suits your risk profile.',
        },
      },
    ],
  },
  {
    pillar: 'cyber-security',
    slug: 'penetration-testing',
    order: 4,
    icon: 'bug',
    name: { id: 'Penetration Testing', en: 'Penetration Testing' },
    headline: {
      id: 'Simulasikan Serangan Nyata, Ungkap Kelemahan Tersembunyi',
      en: 'Simulate Real-World Attacks, Uncover Hidden Weaknesses',
    },
    summary: {
      id: 'Ethical hacker bersertifikat menyimulasikan serangan nyata terhadap jaringan, aplikasi, dan cloud Anda untuk menemukan celah sebelum dimanfaatkan penyerang.',
      en: 'Certified ethical hackers simulate real-world attacks on your networks, applications, and cloud to find exploitable weaknesses before attackers do.',
    },
    body: [
      {
        id: 'Penetration testing (pen test) adalah simulasi serangan siber terhadap sistem komputer, jaringan, atau aplikasi web Anda untuk menguji keberadaan kerentanan yang dapat dieksploitasi. Di DF18, ethical hacker bersertifikat kami menggunakan teknik dan perangkat yang sama dengan penyerang sungguhan untuk menemukan kelemahan sebelum dimanfaatkan pihak yang tidak bertanggung jawab.',
        en: 'A penetration test, or pen test, is a simulated cyber attack against your computer systems, networks, or web applications to check for exploitable vulnerabilities. At DF18, our certified ethical hackers use the same techniques and tools as real-world attackers to identify weaknesses before malicious actors can exploit them.',
      },
      {
        id: 'Pendekatan proaktif ini membantu Anda memahami postur keamanan yang sesungguhnya dan menentukan prioritas perbaikan secara efektif. Setiap pengujian mengikuti rules of engagement yang telah disepakati, dan setiap temuan didokumentasikan lengkap dengan bukti, peringkat risiko, serta panduan perbaikan praktis bagi tim teknis maupun manajemen.',
        en: 'This proactive approach helps you understand your true security posture and prioritize remediation effectively. Every engagement follows agreed rules of engagement, and each finding is documented with evidence, a risk rating, and practical remediation guidance for both technical and management teams.',
      },
    ],
    features: [
      {
        title: { id: 'Pengujian Penetrasi Jaringan', en: 'Network Penetration Testing' },
        description: {
          id: 'Pengujian internal dan eksternal terhadap infrastruktur jaringan dan layanan yang terekspos.',
          en: 'Internal and external testing of your network infrastructure and exposed services.',
        },
      },
      {
        title: { id: 'Pengujian Aplikasi Web', en: 'Web Application Testing' },
        description: {
          id: 'Pengujian mendalam terhadap aplikasi web dan API, mencakup kerentanan umum maupun celah logika bisnis.',
          en: 'In-depth testing of web applications and APIs for common vulnerabilities and business-logic flaws.',
        },
      },
      {
        title: { id: 'Pengujian Aplikasi Mobile', en: 'Mobile Application Testing' },
        description: {
          id: 'Pengujian keamanan aplikasi iOS dan Android beserta layanan back-end-nya.',
          en: 'Security testing of iOS and Android applications and their back-end services.',
        },
      },
      {
        title: { id: 'Pengujian Penetrasi Cloud', en: 'Cloud Penetration Testing' },
        description: {
          id: 'Pengujian terhadap konfigurasi AWS, Azure, dan GCP serta workload yang berjalan di cloud.',
          en: 'Assessment of AWS, Azure, and GCP configurations and cloud-hosted workloads.',
        },
      },
      {
        title: { id: 'Social Engineering', en: 'Social Engineering' },
        description: {
          id: 'Simulasi phishing, vishing, dan pretexting untuk menguji ketahanan lapisan manusia dalam pertahanan Anda.',
          en: 'Simulated phishing, vishing, and pretexting to test the human layer of your defenses.',
        },
      },
      {
        title: { id: 'Laporan & Panduan Remediasi', en: 'Reporting & Remediation Guidance' },
        description: {
          id: 'Laporan yang jelas berisi bukti, peringkat risiko, dan langkah perbaikan terprioritaskan untuk setiap temuan.',
          en: 'Clear reports with evidence, risk ratings, and prioritized steps to fix each finding.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Gambaran realistis tentang bagaimana penyerang dapat menembus lingkungan Anda',
        en: 'A realistic view of how an attacker could breach your environment',
      },
      {
        id: 'Temuan tervalidasi yang benar-benar dapat dieksploitasi, bukan sekadar risiko teoretis',
        en: 'Validated, exploitable findings instead of theoretical risks',
      },
      {
        id: 'Perbaikan terprioritaskan yang mengurangi eksposur nyata',
        en: 'Prioritized remediation that reduces real exposure',
      },
      {
        id: 'Bukti pendukung untuk audit, kepatuhan, dan keyakinan para pemangku kepentingan',
        en: 'Evidence to support audits, compliance, and stakeholder assurance',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah penetration testing aman bagi sistem produksi kami?',
          en: 'Is penetration testing safe for our production systems?',
        },
        answer: {
          id: 'Kami menyepakati ruang lingkup, jadwal, dan rules of engagement bersama Anda sebelum pengujian dimulai, serta berhati-hati agar tidak mengganggu operasional. Pengujian dengan risiko lebih tinggi dapat dijadwalkan di luar jam kerja atau dilakukan di lingkungan staging.',
          en: 'We agree on scope, timing, and rules of engagement with you before testing begins, and take care to avoid disrupting operations. Higher-risk tests can be scheduled outside business hours or performed in a staging environment.',
        },
      },
      {
        question: {
          id: 'Apa perbedaan pengujian black-box, grey-box, dan white-box?',
          en: 'What is the difference between black-box, grey-box, and white-box testing?',
        },
        answer: {
          id: 'Perbedaannya terletak pada seberapa banyak informasi yang diberikan kepada penguji sejak awal — mulai dari tanpa informasi (black-box), sebagian kredensial atau dokumentasi (grey-box), hingga akses penuh ke arsitektur dan kode (white-box). Kami akan merekomendasikan pendekatan yang paling sesuai dengan tujuan Anda.',
          en: 'They differ in how much information the testers receive in advance — from none (black-box), to partial credentials or documentation (grey-box), to full access to architecture and code (white-box). We will recommend the approach that best matches your objectives.',
        },
      },
      {
        question: {
          id: 'Apakah DF18 melakukan pengujian ulang setelah temuan diperbaiki?',
          en: 'Do you retest after we fix the findings?',
        },
        answer: {
          id: 'Pengujian ulang untuk memastikan perbaikan telah efektif dapat diatur sebagai bagian dari kerja sama, dengan ruang lingkup yang disepakati pada tahap perencanaan. Hubungi kami untuk mendiskusikan kebutuhan Anda.',
          en: 'Retesting to confirm that fixes are effective can be arranged as part of the engagement, with its scope agreed during planning. Contact us to discuss your needs.',
        },
      },
    ],
  },
  {
    pillar: 'cyber-security',
    slug: 'digital-forensics-incident-response',
    draft: true,
    order: 5,
    icon: 'fingerprint',
    name: {
      id: 'Digital Forensics & Incident Response (DFIR)',
      en: 'Digital Forensics & Incident Response (DFIR)',
    },
    headline: {
      id: 'Kendalikan Insiden. Ungkap Fakta. Pulihkan Operasional.',
      en: 'Contain the Incident. Uncover the Facts. Recover Operations.',
    },
    summary: {
      id: 'Tim forensik digital kami merespons dengan cepat, menemukan akar masalah, mengamankan bukti digital, dan membantu memulihkan operasional bisnis Anda.',
      en: 'Our experienced forensics team responds quickly, finds the root cause, preserves digital evidence, and helps restore your operations.',
    },
    body: [
      {
        id: 'Ketika insiden keamanan terjadi, setiap keputusan sangat menentukan. Tim forensik digital DF18 yang berpengalaman merespons dengan cepat, menelusuri akar masalah, mengumpulkan serta mengamankan bukti digital, dan membantu memulihkan operasional bisnis Anda secepat mungkin.',
        en: 'When a security incident strikes, every decision matters. DF18’s experienced digital forensics team responds quickly, gets to the root cause, gathers and preserves digital evidence, and helps you restore business operations as quickly as possible.',
      },
      {
        id: 'Penanganan insiden dikoordinasikan melalui DF18-CSIRT, tim tanggap insiden keamanan siber kami, yang menangani kasus seperti web defacement, serangan DDoS, infeksi malware, dan phishing. Selain membendung dan memulihkan, kami mendokumentasikan apa yang terjadi dan mengapa. Bukti dikumpulkan dan ditangani sesuai kaidah forensik sehingga dapat mendukung investigasi internal, pelaporan kepada regulator, maupun proses hukum bila diperlukan, disertai rekomendasi untuk mencegah insiden serupa terulang.',
        en: 'Incident handling is coordinated through DF18-CSIRT, our cyber security incident response team, which handles cases such as web defacement, DDoS attacks, malware infections, and phishing. Beyond containment and recovery, we document what happened and why. Evidence is collected and handled with forensic care so it can support internal investigations, regulatory reporting, or legal proceedings where needed, along with recommendations to prevent recurrence.',
      },
    ],
    features: [
      {
        title: { id: 'Triase & Containment Insiden', en: 'Incident Triage & Containment' },
        description: {
          id: 'Penilaian cepat atas cakupan dan tingkat keparahan, diikuti tindakan untuk menghentikan penyebaran.',
          en: 'Rapid assessment of scope and severity, followed by actions to stop the spread.',
        },
      },
      {
        title: { id: 'Pengumpulan Bukti Digital', en: 'Digital Evidence Collection' },
        description: {
          id: 'Akuisisi dan pengamanan bukti dari endpoint, server, dan log sesuai kaidah forensik.',
          en: 'Forensically sound acquisition and preservation of evidence from endpoints, servers, and logs.',
        },
      },
      {
        title: { id: 'Analisis Akar Masalah', en: 'Root Cause Analysis' },
        description: {
          id: 'Rekonstruksi kronologi serangan untuk mengetahui bagaimana penyerang masuk dan apa yang mereka lakukan.',
          en: 'Reconstruction of the attack timeline to establish how attackers got in and what they did.',
        },
      },
      {
        title: { id: 'Analisis Malware', en: 'Malware Analysis' },
        description: {
          id: 'Pemeriksaan file berbahaya untuk memahami perilaku dan indicator of compromise (IoC)-nya.',
          en: 'Examination of malicious files to understand their behavior and indicators of compromise.',
        },
      },
      {
        title: { id: 'Dukungan Pemulihan', en: 'Recovery Support' },
        description: {
          id: 'Pendampingan untuk memberantas ancaman, memulihkan sistem, dan kembali beroperasi normal dengan aman.',
          en: 'Guidance to eradicate threats, restore systems, and safely return to normal operations.',
        },
      },
      {
        title: { id: 'Laporan Pasca-Insiden', en: 'Post-Incident Reporting' },
        description: {
          id: 'Laporan yang jelas berisi temuan, bukti, dan rekomendasi untuk mencegah insiden terulang.',
          en: 'Clear reports with findings, evidence, and recommendations to prevent recurrence.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Penanggulangan lebih cepat dan dampak bisnis yang lebih kecil',
        en: 'Faster containment and reduced business impact',
      },
      {
        id: 'Gambaran kejadian yang jelas dan berbasis bukti',
        en: 'A clear, evidence-based account of what happened',
      },
      {
        id: 'Bukti forensik yang mendukung tindak lanjut internal, regulasi, maupun hukum',
        en: 'Forensic evidence that supports internal, regulatory, and legal follow-up',
      },
      {
        id: 'Langkah konkret untuk mencegah insiden serupa terulang',
        en: 'Concrete steps to prevent the same incident from recurring',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apa yang harus kami lakukan pertama kali jika mencurigai terjadi insiden?',
          en: 'What should we do first if we suspect an incident?',
        },
        answer: {
          id: 'Hindari mematikan atau menghapus data pada sistem yang terdampak karena dapat menghilangkan bukti penting. Bila memungkinkan, isolasi sistem tersebut dari jaringan, catat hal-hal yang Anda amati, lalu hubungi DF18-CSIRT agar tim kami dapat memandu langkah selanjutnya.',
          en: 'Avoid shutting down or wiping affected systems, as this can destroy valuable evidence. If possible, isolate them from the network, write down what you have observed, and contact DF18-CSIRT so our team can guide your next steps.',
        },
      },
      {
        question: {
          id: 'Jenis insiden apa saja yang ditangani DF18-CSIRT?',
          en: 'What types of incidents does DF18-CSIRT handle?',
        },
        answer: {
          id: 'DF18-CSIRT menangani berbagai insiden keamanan siber, antara lain web defacement, serangan DDoS, infeksi malware, dan phishing. Jika Anda ragu apakah suatu kejadian termasuk insiden, hubungi kami dan kami akan membantu menilainya.',
          en: 'DF18-CSIRT handles a range of cyber security incidents, including web defacement, DDoS attacks, malware infections, and phishing. If you are unsure whether something counts as an incident, contact us and we will help you assess it.',
        },
      },
      {
        question: {
          id: 'Bisakah kami menyiapkan dukungan respons insiden sebelum insiden terjadi?',
          en: 'Can we arrange incident response support before an incident happens?',
        },
        answer: {
          id: 'Bisa. Menyepakati ruang lingkup, kontak, dan prosedur eskalasi sejak awal membantu respons dimulai lebih cepat saat dibutuhkan. Hubungi kami untuk mendiskusikan pengaturan yang sesuai dengan organisasi Anda.',
          en: 'Yes. Agreeing on scope, contacts, and escalation procedures in advance helps the response start faster when it matters. Contact us to discuss an arrangement that fits your organization.',
        },
      },
    ],
  },
  {
    pillar: 'cyber-security',
    slug: 'security-awareness',
    draft: true,
    order: 6,
    icon: 'graduation-cap',
    name: { id: 'Security Awareness', en: 'Security Awareness' },
    headline: {
      id: 'Jadikan SDM Anda Garda Terdepan Keamanan',
      en: 'Turn Your People into Your Strongest Line of Defense',
    },
    summary: {
      id: 'Pelatihan, simulasi phishing, dan briefing yang membangun kebiasaan sadar keamanan di seluruh organisasi — dengan kemajuan yang terukur.',
      en: 'Training, phishing simulations, and briefings that build security-conscious habits across your organization — with measurable progress.',
    },
    body: [
      {
        id: 'Teknologi saja tidak cukup untuk menghentikan setiap serangan. Banyak insiden berawal dari satu klik pada email phishing, kata sandi yang digunakan berulang kali, atau panggilan telepon yang meyakinkan. Program Security Awareness DF18 membantu karyawan Anda mengenali, menghindari, dan melaporkan ancaman — menjadikan perilaku sehari-hari sebagai lapisan pertahanan yang aktif.',
        en: 'Technology alone cannot stop every attack. Many incidents begin with a single click on a phishing email, a reused password, or a convincing phone call. DF18’s Security Awareness program helps your people recognize, avoid, and report threats — turning everyday behavior into an active layer of defense.',
      },
      {
        id: 'Program kami memadukan pelatihan berbasis peran, simulasi phishing yang realistis, executive briefing, dan webinar, dengan materi yang diperkaya oleh pengalaman DF18-CSIRT dalam mengikuti isu-isu keamanan informasi terkini. Kemajuan dipantau melalui metrik yang jelas, sehingga Anda dapat melihat peningkatan kesadaran dari waktu ke waktu dan menentukan fokus berikutnya.',
        en: 'Programs combine role-based training, realistic phishing simulations, executive briefings, and webinars, informed by DF18-CSIRT’s ongoing work on current information-security issues. Progress is tracked with clear metrics, so you can see how awareness improves over time and where to focus next.',
      },
    ],
    features: [
      {
        title: { id: 'Pelatihan Kesadaran Keamanan', en: 'Security Awareness Training' },
        description: {
          id: 'Sesi interaktif tentang phishing, pengelolaan kata sandi, penanganan data, dan kebiasaan digital yang aman.',
          en: 'Engaging sessions on phishing, passwords, data handling, and safe digital habits.',
        },
      },
      {
        title: { id: 'Simulasi Phishing', en: 'Phishing Simulation' },
        description: {
          id: 'Kampanye simulasi yang realistis untuk menguji dan memperkuat kewaspadaan karyawan.',
          en: 'Realistic simulated campaigns that test and strengthen employee vigilance.',
        },
      },
      {
        title: { id: 'Pelatihan Berbasis Peran', en: 'Role-Based Training' },
        description: {
          id: 'Materi yang disesuaikan untuk staf IT, developer, tim keuangan, dan peran berisiko tinggi lainnya.',
          en: 'Tailored content for IT staff, developers, finance teams, and other high-risk roles.',
        },
      },
      {
        title: { id: 'Executive Briefing', en: 'Executive Briefings' },
        description: {
          id: 'Sesi terfokus untuk membantu pimpinan memahami risiko siber dan peran mereka dalam mengelolanya.',
          en: 'Focused sessions that help leadership understand cyber risk and their role in managing it.',
        },
      },
      {
        title: { id: 'Webinar & Pembaruan', en: 'Webinars & Updates' },
        description: {
          id: 'Webinar DF18-CSIRT tentang isu keamanan informasi terkini dan ancaman yang sedang berkembang.',
          en: 'DF18-CSIRT webinars on current information-security issues and emerging threats.',
        },
      },
      {
        title: { id: 'Metrik Kesadaran Terukur', en: 'Measurable Awareness Metrics' },
        description: {
          id: 'Tingkat klik, tingkat pelaporan, dan penyelesaian pelatihan dipantau dari waktu ke waktu.',
          en: 'Click rates, reporting rates, and training completion tracked over time.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Berkurangnya keberhasilan upaya phishing dan social engineering',
        en: 'Fewer successful phishing and social engineering attempts',
      },
      {
        id: 'Karyawan yang mampu mengenali dan melaporkan aktivitas mencurigakan',
        en: 'Employees who recognize and report suspicious activity',
      },
      {
        id: 'Pimpinan yang memahami dan turut mengelola risiko siber',
        en: 'Leadership that understands and owns cyber risk',
      },
      {
        id: 'Kemajuan terukur untuk mendukung kepatuhan dan audit',
        en: 'Measurable progress to support compliance and audits',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah materi pelatihan dapat disesuaikan dengan organisasi kami?',
          en: 'Can the training be customized for our organization?',
        },
        answer: {
          id: 'Bisa. Materi, skenario, dan format penyampaian dapat disesuaikan dengan industri, peran, serta kebijakan yang sudah Anda miliki. Hubungi kami untuk mendiskusikan kebutuhan Anda.',
          en: 'Yes. Content, scenarios, and delivery format can be tailored to your industry, roles, and existing policies. Contact us to discuss your requirements.',
        },
      },
      {
        question: {
          id: 'Apakah simulasi phishing aman bagi karyawan?',
          en: 'Are phishing simulations safe for employees?',
        },
        answer: {
          id: 'Simulasi direncanakan bersama Anda sejak awal, menggunakan skenario yang terkendali, dan berfokus pada pembelajaran — bukan mencari kesalahan. Hasilnya dilaporkan dengan tetap menghormati privasi karyawan dan kebijakan internal Anda.',
          en: 'Simulations are planned with you in advance, use controlled scenarios, and focus on learning rather than blame. Results are reported in a way that respects employee privacy and your internal policies.',
        },
      },
      {
        question: {
          id: 'Apakah pelatihan dilakukan secara daring atau tatap muka?',
          en: 'Is training delivered online or on-site?',
        },
        answer: {
          id: 'Kedua format dapat diatur sesuai kebutuhan, jumlah peserta, dan lokasi Anda. Kami akan merekomendasikan kombinasi yang paling efektif pada tahap perencanaan.',
          en: 'Both formats can be arranged depending on your needs, audience size, and locations. We will recommend the most effective mix during planning.',
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Digital Power
  // ---------------------------------------------------------------------------
  {
    pillar: 'digital-power',
    slug: 'solar-pv',
    order: 1,
    icon: 'solar-panel',
    name: { id: 'PLTS (Solar PV)', en: 'Solar PV (PLTS)' },
    headline: {
      id: 'Manfaatkan Energi Surya untuk Operasi yang Lebih Bersih dan Efisien',
      en: 'Harness Solar Energy for Cleaner, More Efficient Operations',
    },
    summary: {
      id: 'PLTS atap dan ground-mounted — mulai dari studi kelayakan dan desain hingga instalasi dan commissioning, dalam konfigurasi on-grid, off-grid, maupun hybrid.',
      en: 'Rooftop and ground-mounted solar PV — from feasibility study and design to installation and commissioning, in on-grid, off-grid, or hybrid setups.',
    },
    body: [
      {
        id: 'Energi surya menawarkan jalan yang praktis bagi perusahaan untuk mengurangi ketergantungan pada listrik jaringan, mengelola biaya energi, dan mendukung target keberlanjutan. DF18 Digital Power menghadirkan sistem PLTS atap dan ground-mounted untuk fasilitas komersial, industri, dan institusi, dalam konfigurasi on-grid, off-grid, maupun hybrid.',
        en: 'Solar energy offers businesses a practical way to reduce reliance on grid electricity, manage energy costs, and support sustainability targets. DF18 Digital Power delivers rooftop and ground-mounted solar PV systems (PLTS) for commercial, industrial, and institutional facilities, in on-grid, off-grid, or hybrid configurations.',
      },
      {
        id: 'Kami menangani seluruh siklus proyek — studi kelayakan, desain sistem, EPC dan instalasi, pengujian, hingga commissioning — dengan memperhatikan ketentuan yang berlaku, termasuk Peraturan Menteri ESDM tentang PLTS Atap dan prosedur interkoneksi PLN untuk sistem yang terhubung ke jaringan. Setiap sistem dapat dihubungkan ke platform smart energy monitoring kami untuk memantau produksi dan kinerja secara real-time.',
        en: 'We handle the full project lifecycle — feasibility study, system design, EPC and installation, testing, and commissioning — taking applicable requirements into account, including the Ministry of Energy and Mineral Resources (ESDM) regulation on rooftop solar and PLN interconnection procedures for grid-connected systems. Every system can be linked to our smart energy monitoring platform for real-time visibility into production and performance.',
      },
    ],
    features: [
      {
        title: { id: 'Studi Kelayakan', en: 'Feasibility Study' },
        description: {
          id: 'Survei lokasi, analisis bayangan dan beban, serta estimasi produksi energi dan kelayakan finansial.',
          en: 'Site survey, shading and load analysis, and energy yield and financial estimates.',
        },
      },
      {
        title: { id: 'Desain & Rekayasa Sistem', en: 'System Design & Engineering' },
        description: {
          id: 'Desain larik panel, inverter, dan sistem proteksi yang disesuaikan dengan lokasi dan pola konsumsi Anda.',
          en: 'PV array, inverter, and protection design sized to your site and consumption.',
        },
      },
      {
        title: { id: 'EPC & Instalasi', en: 'EPC & Installation' },
        description: {
          id: 'Pengadaan dan instalasi oleh tim yang kompeten dengan mengutamakan keselamatan dan kualitas pengerjaan.',
          en: 'Procurement and installation by qualified teams with a focus on safety and workmanship.',
        },
      },
      {
        title: { id: 'Pengujian & Commissioning', en: 'Testing & Commissioning' },
        description: {
          id: 'Pengujian sistematis untuk memastikan kinerja dan keselamatan sistem sebelum serah terima.',
          en: 'Systematic testing to verify performance and safety before handover.',
        },
      },
      {
        title: { id: 'On-Grid, Off-Grid & Hybrid', en: 'On-Grid, Off-Grid & Hybrid' },
        description: {
          id: 'Konfigurasi yang disesuaikan dengan ketersediaan jaringan, kebutuhan keandalan, dan target energi Anda.',
          en: 'Configurations matched to grid availability, reliability needs, and energy goals.',
        },
      },
      {
        title: {
          id: 'Dukungan Perizinan & Interkoneksi',
          en: 'Permitting & Interconnection Support',
        },
        description: {
          id: 'Pendampingan penyiapan dokumen dan proses interkoneksi dengan PLN untuk sistem on-grid.',
          en: 'Assistance with documentation and PLN interconnection processes for grid-tied systems.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Ketergantungan pada listrik jaringan yang berkurang',
        en: 'Reduced dependence on grid electricity',
      },
      {
        id: 'Biaya energi jangka panjang yang lebih dapat diprediksi',
        en: 'More predictable long-term energy costs',
      },
      {
        id: 'Kemajuan menuju target keberlanjutan dan pengurangan emisi',
        en: 'Progress toward sustainability and emissions targets',
      },
      {
        id: 'Visibilitas real-time atas produksi dan kinerja PLTS',
        en: 'Real-time visibility into solar production and performance',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah atap gedung kami cocok untuk PLTS?',
          en: 'Is our rooftop suitable for solar panels?',
        },
        answer: {
          id: 'Kesesuaian atap bergantung pada luas area, orientasi, bayangan, dan kekuatan struktur. Studi kelayakan kami menilai faktor-faktor tersebut sebelum tahap desain dimulai.',
          en: 'Suitability depends on available area, orientation, shading, and structural capacity. Our feasibility study assesses these factors before any design work begins.',
        },
      },
      {
        question: {
          id: 'Apa perbedaan sistem on-grid, off-grid, dan hybrid?',
          en: 'What is the difference between on-grid, off-grid, and hybrid systems?',
        },
        answer: {
          id: 'Sistem on-grid bekerja berdampingan dengan jaringan PLN, sistem off-grid beroperasi secara mandiri, sedangkan sistem hybrid memadukan PLTS dengan baterai dan/atau sumber energi lain untuk fleksibilitas yang lebih tinggi. Pilihan yang tepat bergantung pada kondisi lokasi dan tujuan Anda.',
          en: 'On-grid systems work alongside the PLN grid, off-grid systems operate independently, and hybrid systems combine solar with batteries and/or other sources for greater flexibility. The right choice depends on your site and objectives.',
        },
      },
      {
        question: {
          id: 'Berapa biaya PLTS dan berapa lama periode pengembalian investasinya?',
          en: 'How much does a solar PV system cost, and what is the payback period?',
        },
        answer: {
          id: 'Keduanya bergantung pada kapasitas sistem, kondisi lokasi, konfigurasi, serta tarif dan profil konsumsi listrik Anda. Hubungi kami untuk studi kelayakan, dan kami akan menyiapkan estimasi yang spesifik untuk fasilitas Anda.',
          en: 'Both depend on system size, site conditions, configuration, and your electricity tariff and consumption profile. Contact us for a feasibility study and we will prepare estimates specific to your facility.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
  {
    pillar: 'digital-power',
    slug: 'energy-storage',
    order: 2,
    icon: 'battery-charging',
    name: {
      id: 'Penyimpanan Energi Baterai & Sistem Hybrid',
      en: 'Battery Energy Storage & Hybrid Systems',
    },
    headline: {
      id: 'Simpan Energi, Stabilkan Pasokan, Gunakan Daya Lebih Cerdas',
      en: 'Store Energy, Stabilize Supply, Use Power Smarter',
    },
    summary: {
      id: 'Sistem penyimpanan energi baterai (BESS) dan sistem hybrid untuk menyimpan energi surya, menyediakan daya cadangan, dan membantu mengelola beban puncak.',
      en: 'Battery energy storage (BESS) and hybrid systems that store solar output, provide backup power, and help manage peak demand.',
    },
    body: [
      {
        id: 'Battery Energy Storage System (BESS) memberi Anda kendali atas kapan dan bagaimana energi digunakan. Energi yang tersimpan dapat memenuhi beban malam hari dari produksi PLTS siang hari, menyediakan daya cadangan saat terjadi gangguan, meredam fluktuasi, dan membantu mengelola konsumsi pada periode beban puncak.',
        en: 'A Battery Energy Storage System (BESS) gives you control over when and how energy is used. Stored energy can cover evening loads with daytime solar production, provide backup during outages, smooth out fluctuations, and help manage consumption during peak periods.',
      },
      {
        id: 'DF18 merancang dan mengintegrasikan BESS serta sistem hybrid yang memadukan PLTS, baterai, jaringan PLN, dan genset dalam satu kendali cerdas. Kami menyesuaikan kapasitas setiap sistem dengan profil beban dan kebutuhan ketahanan Anda, memilih teknologi baterai yang tepat, serta mengintegrasikan sistem manajemen dan pemantauan baterai — dengan keselamatan sebagai inti setiap desain.',
        en: 'DF18 designs and integrates BESS and hybrid systems that bring solar PV, batteries, the grid, and generators under intelligent control. We size each system to your load profile and resilience needs, select the appropriate battery technology, and integrate battery management and monitoring — with safety at the core of every design.',
      },
    ],
    features: [
      {
        title: { id: 'Analisis Beban & Kapasitas', en: 'Load & Sizing Analysis' },
        description: {
          id: 'Penentuan kapasitas berbasis data sesuai profil konsumsi dan kebutuhan daya cadangan Anda.',
          en: 'Data-driven sizing based on your consumption profile and backup requirements.',
        },
      },
      {
        title: { id: 'Integrasi Sistem Hybrid', en: 'Hybrid System Integration' },
        description: {
          id: 'Pengoperasian terkoordinasi antara PLTS, baterai, pasokan jaringan, dan genset.',
          en: 'Coordinated operation of solar PV, batteries, grid supply, and generators.',
        },
      },
      {
        title: { id: 'Daya Cadangan', en: 'Backup Power' },
        description: {
          id: 'Energi tersimpan untuk menjaga beban kritis tetap beroperasi saat terjadi gangguan jaringan.',
          en: 'Stored energy to keep critical loads running during grid disturbances.',
        },
      },
      {
        title: { id: 'Manajemen Beban Puncak', en: 'Peak Load Management' },
        description: {
          id: 'Strategi pengosongan baterai untuk membantu mengelola kebutuhan daya pada periode beban puncak.',
          en: 'Discharge strategies that help manage demand during peak periods.',
        },
      },
      {
        title: { id: 'Manajemen & Pemantauan Baterai', en: 'Battery Management & Monitoring' },
        description: {
          id: 'Visibilitas atas tingkat pengisian, kesehatan baterai, dan alarm sistem.',
          en: 'Visibility into state of charge, battery health, and system alarms.',
        },
      },
      {
        title: { id: 'Rekayasa Berorientasi Keselamatan', en: 'Safety-Focused Engineering' },
        description: {
          id: 'Aspek proteksi, ventilasi, dan keselamatan kebakaran diperhitungkan dalam setiap desain.',
          en: 'Protection, ventilation, and fire-safety considerations built into every design.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Kemandirian dan ketahanan energi yang lebih tinggi',
        en: 'Greater energy independence and resilience',
      },
      {
        id: 'Pemanfaatan produksi PLTS di lokasi secara lebih optimal',
        en: 'More value from on-site solar production',
      },
      {
        id: 'Kontinuitas beban kritis saat terjadi pemadaman',
        en: 'Continuity for critical loads during outages',
      },
      {
        id: 'Kendali yang lebih baik atas beban puncak',
        en: 'Better control over peak demand',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah BESS dapat ditambahkan ke PLTS yang sudah ada?',
          en: 'Can a BESS be added to an existing solar PV system?',
        },
        answer: {
          id: 'Dalam banyak kasus, bisa. Kompatibilitasnya bergantung pada inverter yang terpasang, tata letak kelistrikan, dan tujuan Anda; kami menilai hal-hal tersebut sebelum merekomendasikan solusi.',
          en: 'In many cases, yes. Compatibility depends on your existing inverters, electrical layout, and objectives; we assess these before recommending a solution.',
        },
      },
      {
        question: {
          id: 'Apakah BESS dapat menggantikan genset kami?',
          en: 'Can a BESS replace our generator set?',
        },
        answer: {
          id: 'BESS dapat mengurangi waktu operasi genset atau melengkapinya, dan pada beberapa aplikasi dapat menggantikannya. Jawaban yang tepat bergantung pada beban, durasi cadangan yang dibutuhkan, dan anggaran Anda.',
          en: 'A BESS can reduce generator runtime or complement it, and in some applications replace it. The right answer depends on your load, the backup duration you need, and your budget.',
        },
      },
      {
        question: {
          id: 'Berapa kapasitas yang kami butuhkan?',
          en: 'What capacity do we need?',
        },
        answer: {
          id: 'Kapasitas bergantung pada beban yang ingin didukung, durasinya, dan bagaimana energi tersimpan akan dimanfaatkan. Hubungi kami untuk analisis beban dan rekomendasi yang disesuaikan.',
          en: 'Capacity depends on which loads you want to support, for how long, and how you plan to use the stored energy. Contact us for a load analysis and a tailored recommendation.',
        },
      },
    ],
    draft: true,
  },
  {
    pillar: 'digital-power',
    slug: 'power-systems',
    order: 3,
    icon: 'plug-zap',
    name: {
      id: 'Sistem Kelistrikan & Kualitas Daya',
      en: 'Electrical Power Systems & Power Quality',
    },
    headline: {
      id: 'Daya yang Bersih dan Stabil untuk Operasi Kritis',
      en: 'Clean, Stable Power for Critical Operations',
    },
    summary: {
      id: 'Desain, instalasi, dan peningkatan panel distribusi, UPS, genset, dan sistem pembumian — dilengkapi analisis kualitas daya untuk fasilitas kritis.',
      en: 'Design, installation, and upgrades of distribution panels, UPS, generator sets, and grounding — plus power quality analysis for critical facilities.',
    },
    body: [
      {
        id: 'Data center, fasilitas industri, dan gedung komersial bergantung pada infrastruktur kelistrikan yang aman, stabil, dan siap berkembang. Penurunan tegangan (voltage sag), harmonisa, sistem pembumian yang buruk, atau distribusi daya yang tidak memadai dapat menyebabkan kerusakan peralatan, downtime tak terencana, dan risiko keselamatan.',
        en: 'Data centers, industrial plants, and commercial buildings depend on electrical infrastructure that is safe, stable, and ready for growth. Voltage sags, harmonics, poor grounding, or undersized distribution can lead to equipment damage, unplanned downtime, and safety risks.',
      },
      {
        id: 'DF18 Digital Power merancang, memasang, dan meningkatkan sistem kelistrikan — mulai dari panel distribusi tegangan rendah, UPS, dan genset hingga sistem pembumian dan proteksi petir. Analisis kualitas daya kami mengidentifikasi sumber masalah dan merekomendasikan langkah perbaikan, dengan pekerjaan yang mengacu pada standar yang berlaku seperti PUIL dan SNI terkait.',
        en: 'DF18 Digital Power designs, installs, and upgrades electrical power systems — from low-voltage distribution panels, UPS, and generator sets to grounding and lightning protection. Our power quality analysis traces issues to their source and recommends corrective measures, with work carried out with reference to applicable standards such as PUIL and relevant SNI.',
      },
    ],
    features: [
      {
        title: { id: 'Panel Distribusi', en: 'Distribution Panels' },
        description: {
          id: 'Desain dan instalasi panel distribusi tegangan rendah sesuai beban saat ini dan pengembangan ke depan.',
          en: 'Design and installation of LV distribution panels sized for current and future loads.',
        },
      },
      {
        title: { id: 'Sistem UPS', en: 'UPS Systems' },
        description: {
          id: 'Pasokan daya tanpa putus untuk perangkat TI dan peralatan kritis, dengan redundansi yang sesuai.',
          en: 'Uninterruptible power for IT and critical equipment, with appropriate redundancy.',
        },
      },
      {
        title: { id: 'Genset', en: 'Generator Sets' },
        description: {
          id: 'Pemilihan, instalasi, dan integrasi genset dengan sistem transfer otomatis (ATS).',
          en: 'Generator selection, installation, and integration with automatic transfer switches.',
        },
      },
      {
        title: { id: 'Pembumian & Proteksi Petir', en: 'Grounding & Lightning Protection' },
        description: {
          id: 'Sistem pembumian dan proteksi petir untuk melindungi manusia dan peralatan.',
          en: 'Grounding and lightning protection systems that protect people and equipment.',
        },
      },
      {
        title: { id: 'Analisis Kualitas Daya', en: 'Power Quality Analysis' },
        description: {
          id: 'Pengukuran harmonisa, gangguan tegangan, dan faktor daya untuk menemukan sumber masalah.',
          en: 'Measurement of harmonics, voltage events, and power factor to pinpoint issues.',
        },
      },
      {
        title: { id: 'Perbaikan Faktor Daya', en: 'Power Factor Correction' },
        description: {
          id: 'Kapasitor bank dan filter untuk meningkatkan efisiensi dan mengurangi tekanan pada peralatan.',
          en: 'Capacitor banks and filters that improve efficiency and reduce stress on equipment.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Gangguan dan kerusakan peralatan akibat masalah daya yang berkurang',
        en: 'Fewer power-related disruptions and equipment failures',
      },
      {
        id: 'Instalasi listrik yang lebih aman bagi manusia dan aset',
        en: 'Safer electrical installations for people and assets',
      },
      {
        id: 'Infrastruktur daya yang siap untuk pengembangan',
        en: 'Power infrastructure ready for future expansion',
      },
      {
        id: 'Data kualitas daya yang jelas sebagai dasar keputusan investasi',
        en: 'Clear power quality data to guide investment decisions',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Bagaimana kami tahu jika ada masalah kualitas daya?',
          en: 'How do we know if we have a power quality problem?',
        },
        answer: {
          id: 'Tanda-tanda umum antara lain kerusakan peralatan tanpa sebab yang jelas, panas berlebih, pemutus daya yang sering trip, atau lampu yang berkedip. Pengukuran kualitas daya dalam periode yang representatif dapat memastikan penyebabnya.',
          en: 'Common signs include unexplained equipment failures, overheating, nuisance tripping, or flickering lights. Power quality measurement over a representative period can confirm the cause.',
        },
      },
      {
        question: {
          id: 'Apakah DF18 dapat bekerja di fasilitas yang sedang beroperasi, seperti data center?',
          en: 'Can you work in operational facilities such as data centers?',
        },
        answer: {
          id: 'Pekerjaan di fasilitas yang sedang beroperasi memerlukan perencanaan yang cermat. Kami mengoordinasikan jadwal, prosedur switching, dan penyediaan daya sementara bersama tim Anda untuk meminimalkan gangguan.',
          en: 'Work in operational facilities requires careful planning. We coordinate schedules, switching procedures, and temporary power arrangements with your team to minimize disruption.',
        },
      },
      {
        question: {
          id: 'Apakah DF18 hanya memasang sistem baru, atau juga meningkatkan sistem yang ada?',
          en: 'Do you only install new systems, or also upgrade existing ones?',
        },
        answer: {
          id: 'Keduanya. Kami dapat menilai instalasi yang ada dan merekomendasikan peningkatan, perluasan, atau penggantian berdasarkan kondisinya dan kebutuhan Anda ke depan.',
          en: 'Both. We can assess your existing installation and recommend upgrades, expansions, or replacements based on its condition and your future needs.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
  {
    pillar: 'digital-power',
    slug: 'smart-energy-monitoring',
    order: 4,
    icon: 'activity',
    name: { id: 'Smart Energy Monitoring', en: 'Smart Energy Monitoring' },
    headline: {
      id: 'Pantau Setiap Kilowatt, Tindak Lanjuti Setiap Wawasan',
      en: 'See Every Kilowatt, Act on Every Insight',
    },
    summary: {
      id: 'Metering berbasis IoT, dashboard real-time, analitik, dan peringatan yang mengubah data energi menjadi keputusan — diamankan oleh keahlian cyber security DF18.',
      en: 'IoT metering, real-time dashboards, analytics, and alerts that turn energy data into decisions — secured by DF18’s cyber security expertise.',
    },
    body: [
      {
        id: 'Anda tidak dapat mengelola apa yang tidak dapat Anda ukur. Smart Energy Monitoring dari DF18 menghubungkan meter dan sensor IoT di seluruh fasilitas, PLTS, baterai, dan sistem kelistrikan Anda ke dalam satu platform, sehingga konsumsi, produksi, dan kualitas daya dapat dipantau secara real-time.',
        en: 'You cannot manage what you cannot measure. DF18’s Smart Energy Monitoring connects IoT meters and sensors across your facilities, solar PV, batteries, and electrical systems to a single platform, giving you real-time visibility into consumption, generation, and power quality.',
      },
      {
        id: 'Analitik menyoroti pemborosan, anomali, dan peluang penghematan, sementara peringatan yang dapat dikonfigurasi memberi tahu tim Anda sebelum masalah kecil berkembang menjadi masalah besar. Karena sistem energi yang terhubung turut memperluas permukaan serangan, platform dan perangkatnya dirancang serta diperkuat bersama tim cyber security DF18 — tim yang sama yang menjalankan SOC 24/7 kami.',
        en: 'Analytics highlight waste, anomalies, and savings opportunities, while configurable alerts notify your team before small issues become costly problems. Because connected energy systems expand your attack surface, the platform and devices are designed and hardened with DF18’s cyber security team — the same team that runs our 24/7 SOC.',
      },
    ],
    features: [
      {
        title: { id: 'Metering & Sensor IoT', en: 'IoT Metering & Sensors' },
        description: {
          id: 'Meter pintar dan sensor yang menangkap data energi dengan tingkat detail yang tepat.',
          en: 'Smart meters and sensors that capture energy data at the right level of detail.',
        },
      },
      {
        title: { id: 'Dashboard Real-Time', en: 'Real-Time Dashboards' },
        description: {
          id: 'Tampilan langsung atas konsumsi, produksi, dan indikator utama di seluruh lokasi.',
          en: 'Live views of consumption, generation, and key indicators across sites.',
        },
      },
      {
        title: { id: 'Analitik Energi', en: 'Energy Analytics' },
        description: {
          id: 'Tren, baseline, dan perbandingan yang mengungkap pemborosan serta peluang penghematan.',
          en: 'Trends, baselines, and comparisons that reveal waste and savings opportunities.',
        },
      },
      {
        title: { id: 'Peringatan & Notifikasi', en: 'Alerts & Notifications' },
        description: {
          id: 'Peringatan yang dapat dikonfigurasi untuk anomali, gangguan, dan pelampauan ambang batas.',
          en: 'Configurable alerts for anomalies, outages, and threshold breaches.',
        },
      },
      {
        title: { id: 'Pelaporan Otomatis', en: 'Automated Reporting' },
        description: {
          id: 'Laporan terjadwal untuk mendukung tinjauan manajemen dan pelaporan keberlanjutan.',
          en: 'Scheduled reports to support management reviews and sustainability reporting.',
        },
      },
      {
        title: { id: 'Platform yang Aman', en: 'Cyber-Secured Platform' },
        description: {
          id: 'Onboarding perangkat yang aman, enkripsi data, dan kontrol akses yang dirancang bersama tim cyber security DF18.',
          en: 'Secure device onboarding, encrypted data, and access controls designed with DF18’s cyber team.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Visibilitas real-time atas seluruh aset energi',
        en: 'Real-time visibility across all energy assets',
      },
      {
        id: 'Keputusan efisiensi dan investasi berbasis data',
        en: 'Data-driven decisions on efficiency and investment',
      },
      {
        id: 'Deteksi gangguan dan konsumsi abnormal yang lebih cepat',
        en: 'Faster detection of faults and abnormal consumption',
      },
      {
        id: 'Data energi yang terlindungi dari ancaman siber',
        en: 'Energy data protected against cyber threats',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah platform dapat bekerja dengan meter dan peralatan yang sudah kami miliki?',
          en: 'Can the platform work with our existing meters and equipment?',
        },
        answer: {
          id: 'Sering kali bisa, tergantung protokol komunikasi yang didukung peralatan Anda. Kami meninjau perangkat yang ada dan merekomendasikan apa yang dapat diintegrasikan serta apa yang mungkin perlu ditambahkan.',
          en: 'Often, yes, depending on the communication protocols your equipment supports. We review your existing devices and recommend what can be integrated and what may need to be added.',
        },
      },
      {
        question: {
          id: 'Bagaimana keamanan data energi kami dijaga?',
          en: 'How is our energy data kept secure?',
        },
        answer: {
          id: 'Keamanan diperhitungkan dari perangkat hingga dashboard, termasuk segmentasi jaringan, komunikasi terenkripsi, dan akses berbasis peran. Tim cyber security kami meninjau arsitekturnya sebagai bagian dari setiap implementasi.',
          en: 'Security is considered from device to dashboard, including network segmentation, encrypted communication, and role-based access. Our cyber security team reviews the architecture as part of each deployment.',
        },
      },
      {
        question: {
          id: 'Apakah kami dapat memantau beberapa lokasi dari satu tempat?',
          en: 'Can we monitor multiple sites from one place?',
        },
        answer: {
          id: 'Bisa. Platform dirancang untuk menggabungkan data dari beberapa gedung atau lokasi ke dalam satu tampilan. Hubungi kami untuk mendiskusikan lokasi dan kebutuhan Anda.',
          en: 'Yes. The platform is designed to consolidate data from multiple buildings or sites into a single view. Contact us to discuss your locations and requirements.',
        },
      },
    ],
    draft: true,
  },
  {
    pillar: 'digital-power',
    slug: 'energy-audit',
    order: 5,
    icon: 'gauge',
    name: { id: 'Audit & Efisiensi Energi', en: 'Energy Audit & Efficiency' },
    headline: {
      id: 'Ketahui ke Mana Energi Mengalir, lalu Gunakan Lebih Hemat',
      en: 'Know Where Your Energy Goes, Then Use Less of It',
    },
    summary: {
      id: 'Audit energi untuk menetapkan baseline, menemukan pemborosan, dan menghasilkan rekomendasi efisiensi terprioritaskan yang dapat ditindaklanjuti.',
      en: 'Energy audits that establish your baseline, pinpoint waste, and deliver prioritized efficiency recommendations you can act on.',
    },
    body: [
      {
        id: 'Setiap fasilitas memiliki kehilangan energi yang tersembunyi — pada pencahayaan, sistem tata udara (HVAC), motor listrik, udara tekan, atau sekadar pada penjadwalan pengoperasian peralatan. Audit energi mengungkap semuanya. DF18 mengukur dan menganalisis penggunaan energi di seluruh operasional Anda untuk menetapkan baseline yang andal dan mengidentifikasi area perbaikan dengan dampak terbesar.',
        en: 'Every facility has hidden energy losses — in lighting, HVAC, motors, compressed air, or simply in how equipment is scheduled. An energy audit brings them to light. DF18 measures and analyzes how energy is used across your operations to establish a reliable baseline and identify where improvements will have the greatest impact.',
      },
      {
        id: 'Temuan kami diterjemahkan menjadi rekomendasi terprioritaskan, mulai dari perubahan operasional berbiaya rendah hingga investasi modal seperti PLTS atau penggantian peralatan, masing-masing dilengkapi estimasi manfaatnya. Bila relevan, rekomendasi dapat diselaraskan dengan prinsip manajemen energi ISO 50001 serta regulasi konservasi energi yang berlaku di Indonesia, dan kemajuannya dapat dipantau melalui platform smart energy monitoring kami.',
        en: 'Our findings become prioritized recommendations — from low-cost operational changes to capital investments such as solar PV or equipment upgrades — each with estimated benefits. Where relevant, recommendations can be aligned with ISO 50001 energy management principles and applicable energy conservation regulations in Indonesia, and progress can be tracked through our smart energy monitoring platform.',
      },
    ],
    features: [
      {
        title: { id: 'Audit Awal & Terperinci', en: 'Walk-Through & Detailed Audits' },
        description: {
          id: 'Kedalaman audit yang disesuaikan dengan fasilitas Anda, dari survei awal hingga pengukuran terperinci.',
          en: 'Audit depth matched to your facility, from an initial survey to detailed measurement.',
        },
      },
      {
        title: { id: 'Baseline Energi', en: 'Energy Baseline' },
        description: {
          id: 'Titik acuan konsumsi terukur sebagai dasar verifikasi penghematan.',
          en: 'A measured consumption reference point against which savings can be verified.',
        },
      },
      {
        title: { id: 'Analisis Tingkat Sistem', en: 'System-Level Analysis' },
        description: {
          id: 'Penilaian terhadap pencahayaan, HVAC, motor, udara tekan, dan sistem kelistrikan.',
          en: 'Assessment of lighting, HVAC, motors, compressed air, and electrical systems.',
        },
      },
      {
        title: { id: 'Rekomendasi Terprioritaskan', en: 'Prioritized Recommendations' },
        description: {
          id: 'Langkah efisiensi yang diurutkan berdasarkan estimasi penghematan, biaya, dan kemudahan implementasi.',
          en: 'Efficiency measures ranked by estimated savings, cost, and ease of implementation.',
        },
      },
      {
        title: { id: 'Keselarasan ISO 50001', en: 'ISO 50001 Alignment' },
        description: {
          id: 'Rekomendasi yang disusun untuk mendukung sistem manajemen energi yang selaras dengan ISO 50001.',
          en: 'Recommendations structured to support an energy management system aligned with ISO 50001.',
        },
      },
      {
        title: { id: 'Pengukuran & Verifikasi', en: 'Measurement & Verification' },
        description: {
          id: 'Pemantauan berkelanjutan untuk memastikan langkah yang diterapkan memberikan hasil.',
          en: 'Ongoing tracking to confirm that implemented measures deliver results.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Gambaran jelas tentang di mana dan bagaimana energi digunakan',
        en: 'A clear picture of where and how energy is used',
      },
      {
        id: 'Peta jalan efisiensi yang terprioritaskan dan terhitung biayanya',
        en: 'A prioritized, costed roadmap for efficiency',
      },
      {
        id: 'Peluang menurunkan konsumsi energi dan biaya operasional',
        en: 'Opportunities to reduce energy consumption and operating costs',
      },
      {
        id: 'Fondasi untuk manajemen energi dan pelaporan keberlanjutan',
        en: 'A foundation for energy management and sustainability reporting',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Berapa lama audit energi berlangsung?',
          en: 'How long does an energy audit take?',
        },
        answer: {
          id: 'Durasinya bergantung pada ukuran dan kompleksitas fasilitas serta kedalaman audit yang dibutuhkan. Kami akan mengusulkan ruang lingkup dan jadwal setelah diskusi awal.',
          en: 'It depends on the size and complexity of your facility and the depth of audit required. We will propose a scope and schedule after an initial discussion.',
        },
      },
      {
        question: {
          id: 'Apakah audit akan mengganggu operasional kami?',
          en: 'Will the audit disrupt our operations?',
        },
        answer: {
          id: 'Audit direncanakan untuk meminimalkan gangguan. Sebagian besar pengukuran dapat dilakukan saat fasilitas beroperasi normal, dan setiap kebutuhan akses dikoordinasikan sebelumnya.',
          en: 'Audits are planned to minimize disruption. Most measurements can be taken while your facility runs normally, and any access needs are coordinated in advance.',
        },
      },
      {
        question: {
          id: 'Apakah DF18 juga dapat menerapkan rekomendasinya?',
          en: 'Can DF18 also implement the recommendations?',
        },
        answer: {
          id: 'Bisa. Melalui Digital Power, kami dapat mendukung implementasi — mulai dari PLTS dan penyimpanan energi hingga peningkatan sistem kelistrikan dan pemantauan. Hubungi kami untuk mendiskusikan langkah selanjutnya.',
          en: 'Yes. Through Digital Power we can support implementation — from solar PV and energy storage to electrical upgrades and monitoring. Contact us to discuss next steps.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
  {
    pillar: 'digital-power',
    slug: 'operation-maintenance',
    order: 6,
    icon: 'wrench',
    name: { id: 'Operasi & Pemeliharaan', en: 'Operation & Maintenance' },
    headline: {
      id: 'Jaga Kinerja Aset Energi Anda dari Tahun ke Tahun',
      en: 'Keep Your Energy Assets Performing, Year After Year',
    },
    summary: {
      id: 'Pemeliharaan preventif dan korektif, pemantauan kinerja, serta dukungan berbasis SLA untuk aset PLTS dan kelistrikan.',
      en: 'Preventive and corrective maintenance, performance monitoring, and SLA-based support for solar PV and electrical assets.',
    },
    body: [
      {
        id: 'PLTS, baterai, dan sistem kelistrikan baru memberikan nilai maksimal bila dipelihara dengan baik. Kotoran pada panel, sambungan yang longgar, degradasi komponen, dan gangguan yang tidak terdeteksi perlahan menurunkan kinerja dan meningkatkan risiko.',
        en: 'Solar PV, battery, and electrical systems deliver their full value only when they are properly maintained. Soiling, loose connections, component degradation, and undetected faults gradually erode performance and increase risk.',
      },
      {
        id: 'Layanan Operasi & Pemeliharaan DF18 memadukan pemeliharaan preventif terjadwal, pemeliharaan korektif yang responsif, dan pemantauan kinerja berkelanjutan dalam perjanjian layanan yang disusun sesuai prioritas Anda. Tim kami memantau kondisi aset, melaporkan kinerja secara berkala, dan merekomendasikan langkah perbaikan.',
        en: 'DF18’s Operation & Maintenance service combines scheduled preventive maintenance, responsive corrective maintenance, and continuous performance monitoring under a service agreement built around your priorities. Our team tracks asset health, reports on performance regularly, and recommends improvements.',
      },
    ],
    features: [
      {
        title: { id: 'Pemeliharaan Preventif', en: 'Preventive Maintenance' },
        description: {
          id: 'Inspeksi, pembersihan, dan pengujian terjadwal untuk mencegah kerusakan.',
          en: 'Scheduled inspection, cleaning, and testing to prevent failures.',
        },
      },
      {
        title: { id: 'Pemeliharaan Korektif', en: 'Corrective Maintenance' },
        description: {
          id: 'Penelusuran gangguan dan perbaikan untuk memulihkan sistem saat terjadi kerusakan.',
          en: 'Troubleshooting and repair to restore systems when faults occur.',
        },
      },
      {
        title: { id: 'Pemantauan Kinerja', en: 'Performance Monitoring' },
        description: {
          id: 'Pemantauan berkelanjutan atas output dan kondisi aset dibandingkan kinerja yang diharapkan.',
          en: 'Continuous tracking of output and asset health against expected performance.',
        },
      },
      {
        title: { id: 'Dukungan Berbasis SLA', en: 'SLA-Based Support' },
        description: {
          id: 'Tingkat layanan dan prosedur respons yang ditetapkan dalam perjanjian Anda.',
          en: 'Service levels and response procedures defined in your agreement.',
        },
      },
      {
        title: { id: 'Inspeksi Termal & Kelistrikan', en: 'Thermal & Electrical Inspection' },
        description: {
          id: 'Pengujian termografi dan kelistrikan untuk mendeteksi cacat tersembunyi sejak dini.',
          en: 'Thermographic and electrical testing to detect hidden defects early.',
        },
      },
      {
        title: { id: 'Laporan Kinerja', en: 'Performance Reporting' },
        description: {
          id: 'Laporan berkala mengenai ketersediaan, output, kendala, dan tindakan yang direkomendasikan.',
          en: 'Regular reports on availability, output, issues, and recommended actions.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Kinerja yang terjaga sepanjang masa pakai aset',
        en: 'Sustained performance over the asset’s lifetime',
      },
      {
        id: 'Gangguan tak terencana dan perbaikan mahal yang berkurang',
        en: 'Fewer unplanned outages and costly repairs',
      },
      {
        id: 'Deteksi dini atas gangguan dan degradasi',
        en: 'Early detection of faults and degradation',
      },
      {
        id: 'Akuntabilitas yang jelas melalui tingkat layanan yang ditetapkan',
        en: 'Clear accountability through defined service levels',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah DF18 dapat memelihara sistem yang dipasang oleh kontraktor lain?',
          en: 'Do you maintain systems installed by other contractors?',
        },
        answer: {
          id: 'Hal ini dapat dipertimbangkan setelah asesmen teknis terhadap instalasi, dokumentasi, dan kondisi sistem yang ada.',
          en: 'This can be considered after a technical assessment of the existing installation, its documentation, and its condition.',
        },
      },
      {
        question: {
          id: 'Apa saja yang tercakup dalam perjanjian O&M?',
          en: 'What does an O&M agreement include?',
        },
        answer: {
          id: 'Ruang lingkup disesuaikan dengan aset dan prioritas Anda, dan dapat mencakup pemeliharaan preventif dan korektif, pemantauan, pelaporan, serta pengaturan suku cadang. Tingkat layanan disepakati dalam kontrak.',
          en: 'Scope is tailored to your assets and priorities and may cover preventive and corrective maintenance, monitoring, reporting, and spare-parts arrangements. Service levels are agreed in the contract.',
        },
      },
      {
        question: {
          id: 'Seberapa sering pemeliharaan preventif dilakukan?',
          en: 'How often is preventive maintenance performed?',
        },
        answer: {
          id: 'Frekuensinya bergantung pada jenis aset, kondisi lokasi, dan rekomendasi pabrikan. Kami menyusun jadwal pemeliharaan bersama Anda pada tahap awal kerja sama.',
          en: 'Frequency depends on the type of asset, site conditions, and manufacturer recommendations. We define a maintenance schedule with you at the start of the engagement.',
        },
      },
    ],
    draft: true,
  },

  // ---------------------------------------------------------------------------
  // Core Banking
  // ---------------------------------------------------------------------------
  {
    pillar: 'core-banking',
    slug: 'core-banking-implementation',
    order: 1,
    icon: 'database',
    name: {
      id: 'Implementasi & Migrasi Core Banking',
      en: 'Core Banking Implementation & Migration',
    },
    headline: {
      id: 'Transisi Terkendali Menuju Sistem Inti yang Modern',
      en: 'A Controlled Path to a Modern Core',
    },
    summary: {
      id: 'Implementasi core banking secara menyeluruh — mulai dari analisis kebutuhan dan dukungan pemilihan vendor hingga migrasi data, parallel run, dan go-live.',
      en: 'End-to-end core banking implementation — from requirements and vendor selection support to data migration, parallel run, and go-live.',
    },
    body: [
      {
        id: 'Mengganti atau mengimplementasikan sistem core banking merupakan salah satu proyek paling krusial bagi sebuah bank. Proyek ini menyentuh setiap produk, proses, dan nasabah — dengan ruang kesalahan yang sangat kecil. DF18 membantu bank umum, BPR, BPD, bank syariah, dan fintech merencanakan serta menjalankan implementasi sistem inti secara terstruktur dan disiplin.',
        en: 'Replacing or implementing a core banking system is one of the most critical projects a bank can undertake. It touches every product, process, and customer, and leaves little room for error. DF18 helps banks, BPRs, BPDs, Islamic banks, and fintechs plan and execute core implementations with structure and discipline.',
      },
      {
        id: 'Kami mendampingi Anda mulai dari penyusunan kebutuhan dan pemilihan vendor hingga parameterisasi, migrasi data, pengujian, parallel run, dan go-live. Pendekatan kami menekankan integritas data, pengendalian risiko, dan aspek regulasi di setiap tahap — termasuk ketentuan OJK mengenai tata kelola dan manajemen perubahan TI bank — sehingga transisi berjalan terkendali dan terdokumentasi dengan baik.',
        en: 'We support you from requirements definition and vendor selection through parameterization, data migration, testing, parallel run, and go-live. Our approach emphasizes data integrity, risk control, and regulatory considerations at every stage — including OJK provisions on bank IT governance and change management — so the transition is controlled and well documented.',
      },
    ],
    features: [
      {
        title: { id: 'Analisis Kebutuhan & Gap', en: 'Requirements & Gap Analysis' },
        description: {
          id: 'Kebutuhan bisnis, produk, dan regulasi yang terdokumentasi serta dipetakan terhadap kapabilitas sistem target.',
          en: 'Business, product, and regulatory requirements documented and mapped against target capabilities.',
        },
      },
      {
        title: { id: 'Dukungan Pemilihan Vendor', en: 'Vendor Selection Support' },
        description: {
          id: 'Evaluasi terstruktur atas pilihan solusi core banking berdasarkan kriteria Anda.',
          en: 'Structured evaluation of core banking options against your criteria.',
        },
      },
      {
        title: { id: 'Parameterisasi & Konfigurasi', en: 'Parameterization & Configuration' },
        description: {
          id: 'Konfigurasi produk, akuntansi, dan alur kerja yang sesuai dengan model bisnis Anda.',
          en: 'Products, accounting, and workflows configured to match your business model.',
        },
      },
      {
        title: { id: 'Migrasi Data', en: 'Data Migration' },
        description: {
          id: 'Ekstraksi, pembersihan, pemetaan, dan rekonsiliasi data dari sistem lama.',
          en: 'Extraction, cleansing, mapping, and reconciliation of data from legacy systems.',
        },
      },
      {
        title: { id: 'Pengujian & Parallel Run', en: 'Testing & Parallel Run' },
        description: {
          id: 'SIT, UAT, dan operasi paralel untuk memvalidasi hasil sebelum cutover.',
          en: 'SIT, UAT, and parallel operation to validate results before cutover.',
        },
      },
      {
        title: { id: 'Go-Live & Hypercare', en: 'Go-Live & Hypercare' },
        description: {
          id: 'Cutover yang terkendali dan dukungan intensif pasca-go-live untuk menstabilkan operasional.',
          en: 'Controlled cutover and intensive post-go-live support to stabilize operations.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Transisi ke sistem inti baru yang terkendali dan terdokumentasi',
        en: 'A controlled, well-documented transition to a new core',
      },
      {
        id: 'Data yang bersih dan terekonsiliasi sejak hari pertama',
        en: 'Clean, reconciled data from day one',
      },
      {
        id: 'Risiko proyek dan operasional yang lebih terkendali',
        en: 'Better-managed project and operational risk',
      },
      {
        id: 'Platform yang siap untuk produk baru dan pertumbuhan digital',
        en: 'A platform ready for new products and digital growth',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah DF18 dapat membantu kami memilih vendor core banking?',
          en: 'Can you help us choose a core banking vendor?',
        },
        answer: {
          id: 'Bisa. Kami membantu menyusun kriteria evaluasi, menilai pilihan solusi berdasarkan kebutuhan Anda, dan mendampingi proses seleksi. Hubungi kami untuk mendiskusikan platform yang sedang Anda pertimbangkan.',
          en: 'Yes. We help define evaluation criteria, assess options against your requirements, and support the selection process. Contact us to discuss the platforms you are considering.',
        },
      },
      {
        question: {
          id: 'Berapa lama implementasi core banking berlangsung?',
          en: 'How long does a core banking implementation take?',
        },
        answer: {
          id: 'Durasinya sangat bervariasi, tergantung skala institusi, kompleksitas produk, volume data, dan kebutuhan integrasi. Kami menyusun rencana yang realistis setelah asesmen awal.',
          en: 'Timelines vary widely depending on the size of the institution, product complexity, data volume, and integration needs. We build a realistic plan after an initial assessment.',
        },
      },
      {
        question: {
          id: 'Bagaimana risiko migrasi data dikendalikan?',
          en: 'How do you reduce risk during data migration?',
        },
        answer: {
          id: 'Melalui profiling dan pembersihan data yang cermat, beberapa kali uji coba migrasi (mock migration), rekonsiliasi di setiap tahap, serta parallel run sebelum cutover, disertai rencana fallback yang disepakati sejak awal.',
          en: 'Through careful data profiling and cleansing, repeated mock migrations, reconciliation at every stage, and a parallel run before cutover — with a fallback plan agreed in advance.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
  {
    pillar: 'core-banking',
    slug: 'modernization-integration',
    order: 2,
    icon: 'git-merge',
    name: {
      id: 'Modernisasi & Integrasi Core Banking',
      en: 'Core Modernization & Integration',
    },
    headline: {
      id: 'Buka Potensi Sistem Inti Tanpa Memulai dari Nol',
      en: 'Open Up Your Core Without Starting Over',
    },
    summary: {
      id: 'API layer, middleware, dan microservices di sekitar sistem inti — terhubung dengan BI-FAST, QRIS, Open API SNAP, dan standar pesan ISO 20022.',
      en: 'API layers, middleware, and microservices around your core — connecting to BI-FAST, QRIS, SNAP open APIs, and ISO 20022 messaging.',
    },
    body: [
      {
        id: 'Tidak setiap bank perlu mengganti sistem intinya untuk bergerak lebih cepat. Sering kali, jalan yang lebih tepat adalah memodernisasi di sekitarnya — membuka kapabilitas sistem inti melalui API yang aman, memisahkan layanan baru dari keterbatasan sistem lama, dan terhubung dengan infrastruktur pembayaran Indonesia yang terus berkembang.',
        en: 'Not every bank needs to replace its core to move faster. Often, the better path is to modernize around it — exposing core capabilities through secure APIs, decoupling new services from legacy constraints, and connecting to Indonesia’s evolving payment infrastructure.',
      },
      {
        id: 'DF18 merancang dan membangun lapisan integrasi, middleware, dan microservices yang menghubungkan sistem core banking Anda dengan kanal digital, mitra, dan sistem pembayaran nasional seperti BI-FAST dan QRIS. Kami bekerja dengan memperhatikan Standar Nasional Open API Pembayaran (SNAP) dari Bank Indonesia dan standar pesan ISO 20022, serta menerapkan keahlian keamanan DF18 pada setiap API yang dibuka.',
        en: 'DF18 designs and builds integration layers, middleware, and microservices that connect your core banking system to digital channels, partners, and national payment systems such as BI-FAST and QRIS. We work with Bank Indonesia’s National Open API Payment Standard (SNAP) and ISO 20022 messaging in mind, and apply DF18’s security expertise to every API we expose.',
      },
    ],
    features: [
      {
        title: { id: 'API Layer & Gateway', en: 'API Layer & Gateway' },
        description: {
          id: 'API yang aman dan terkelola untuk membuka fungsi sistem inti bagi kanal dan mitra.',
          en: 'Secure, managed APIs that expose core functions to channels and partners.',
        },
      },
      {
        title: { id: 'Middleware & ESB', en: 'Middleware & ESB' },
        description: {
          id: 'Middleware integrasi yang mengorkestrasi aliran data antara sistem inti dan sistem pendukungnya.',
          en: 'Integration middleware that orchestrates data flows between the core and surrounding systems.',
        },
      },
      {
        title: { id: 'Konektivitas Sistem Pembayaran', en: 'Payment System Connectivity' },
        description: {
          id: 'Integrasi dengan infrastruktur pembayaran nasional seperti BI-FAST dan QRIS.',
          en: 'Integration with national payment infrastructure such as BI-FAST and QRIS.',
        },
      },
      {
        title: { id: 'Keselarasan Open API SNAP', en: 'SNAP Open API Alignment' },
        description: {
          id: 'Desain API yang memperhatikan standar Open API SNAP dari Bank Indonesia.',
          en: 'API designs that take Bank Indonesia’s SNAP open API standard into account.',
        },
      },
      {
        title: { id: 'Pesan ISO 20022', en: 'ISO 20022 Messaging' },
        description: {
          id: 'Dukungan pesan pembayaran yang terstruktur dan kaya data berbasis ISO 20022.',
          en: 'Support for structured, data-rich payment messaging based on ISO 20022.',
        },
      },
      {
        title: { id: 'Arsitektur Microservices', en: 'Microservices Architecture' },
        description: {
          id: 'Kapabilitas baru dibangun sebagai layanan independen di sekitar sistem inti yang stabil.',
          en: 'New capabilities built as independent services around a stable core.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Peluncuran produk dan kemitraan baru yang lebih cepat',
        en: 'Faster launch of new products and partnerships',
      },
      {
        id: 'Ketergantungan yang lebih rendah pada perubahan di sistem inti lama',
        en: 'Less dependence on changes inside the legacy core',
      },
      {
        id: 'Kesiapan menghadapi inisiatif pembayaran nasional dan open API',
        en: 'Readiness for national payment and open API initiatives',
      },
      {
        id: 'Integrasi yang aman dan tertata di seluruh bank',
        en: 'Secure, well-governed integration across the bank',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah kami harus mengganti sistem inti untuk mengadopsi open API?',
          en: 'Do we need to replace our core to adopt open APIs?',
        },
        answer: {
          id: 'Tidak selalu. Dalam banyak kasus, lapisan integrasi dapat membuka fungsi yang dibutuhkan tanpa mengganti sistem inti. Kami menilai arsitektur Anda saat ini untuk merekomendasikan pendekatan yang tepat.',
          en: 'Not necessarily. In many cases an integration layer can expose the required functions while the core stays in place. We assess your current architecture to recommend the right approach.',
        },
      },
      {
        question: {
          id: 'Apakah DF18 dapat membantu kami terhubung ke BI-FAST atau QRIS?',
          en: 'Can you help us connect to BI-FAST or QRIS?',
        },
        answer: {
          id: 'Kami dapat mendukung integrasi teknis antara sistem Anda dan layanan pembayaran tersebut. Persyaratan kepesertaan ditetapkan oleh otoritas terkait, dan kami membantu Anda mempersiapkannya.',
          en: 'We can support the technical integration between your systems and these payment services. Participation requirements are set by the relevant authorities, and we help you prepare accordingly.',
        },
      },
      {
        question: {
          id: 'Bagaimana keamanan API dijaga?',
          en: 'How do you keep APIs secure?',
        },
        answer: {
          id: 'Melalui API gateway, autentikasi dan otorisasi yang kuat, enkripsi, pembatasan laju (rate limiting), serta pemantauan — dilengkapi pengujian keamanan oleh tim cyber security DF18.',
          en: 'Through API gateways, strong authentication and authorization, encryption, rate limiting, and monitoring — complemented by security testing from DF18’s cyber security team.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
  {
    pillar: 'core-banking',
    slug: 'digital-banking-channels',
    order: 3,
    icon: 'smartphone',
    name: { id: 'Kanal Perbankan Digital', en: 'Digital Banking Channels' },
    headline: {
      id: 'Pengalaman Perbankan yang Diharapkan Nasabah Anda',
      en: 'Banking Experiences Your Customers Expect',
    },
    summary: {
      id: 'Mobile banking dan internet banking, onboarding digital dengan e-KYC, serta integrasi yang mulus dengan sistem core banking Anda.',
      en: 'Mobile and internet banking, digital onboarding with e-KYC, and seamless integration with your core banking system.',
    },
    body: [
      {
        id: 'Nasabah semakin menilai bank dari aplikasinya. Onboarding yang cepat, alur yang intuitif, dan transaksi yang andal kini menjadi ekspektasi dasar — baik bagi bank besar maupun BPR. DF18 membantu institusi keuangan merancang, membangun, dan mengintegrasikan kanal digital yang nyaman sekaligus aman.',
        en: 'Customers increasingly judge their bank by its app. Fast onboarding, intuitive journeys, and reliable transactions are now baseline expectations — for large banks and BPRs alike. DF18 helps financial institutions design, build, and integrate digital channels that are both convenient and secure.',
      },
      {
        id: 'Kami menghadirkan solusi mobile banking dan internet banking, onboarding digital dengan e-KYC, serta integrasi yang menghubungkannya dengan sistem inti, sistem pembayaran, dan layanan pihak ketiga. Aspek keamanan dan regulasi — termasuk ketentuan OJK mengenai layanan perbankan digital dan pelindungan data pribadi — dirancang sejak awal, dan setiap kanal dapat diuji oleh tim penetration testing DF18 sebelum diluncurkan.',
        en: 'We deliver mobile and internet banking solutions, digital onboarding with e-KYC, and the integration that connects them to your core, payment systems, and third-party services. Security and regulatory considerations — including OJK provisions on digital banking services and personal data protection — are designed in from the start, and every channel can be tested by DF18’s penetration testing team before launch.',
      },
    ],
    features: [
      {
        title: { id: 'Mobile Banking', en: 'Mobile Banking' },
        description: {
          id: 'Aplikasi native maupun lintas platform untuk transaksi perbankan sehari-hari di iOS dan Android.',
          en: 'Native or cross-platform apps for everyday banking on iOS and Android.',
        },
      },
      {
        title: { id: 'Internet Banking', en: 'Internet Banking' },
        description: {
          id: 'Layanan perbankan berbasis web yang aman untuk nasabah ritel maupun korporasi.',
          en: 'Secure web banking for retail and business customers.',
        },
      },
      {
        title: { id: 'Onboarding Digital & e-KYC', en: 'Digital Onboarding & e-KYC' },
        description: {
          id: 'Pembukaan rekening jarak jauh dengan verifikasi identitas dan liveness check.',
          en: 'Remote account opening with identity verification and liveness checks.',
        },
      },
      {
        title: { id: 'Integrasi Core & Pembayaran', en: 'Core & Payment Integration' },
        description: {
          id: 'Koneksi real-time ke core banking, sistem pembayaran, dan mitra.',
          en: 'Real-time connections to core banking, payment systems, and partners.',
        },
      },
      {
        title: { id: 'Keamanan Sejak Desain', en: 'Security by Design' },
        description: {
          id: 'Autentikasi yang kuat, kontrol fraud, dan penguatan aplikasi sejak tahap awal.',
          en: 'Strong authentication, fraud controls, and app hardening from the start.',
        },
      },
      {
        title: { id: 'Uji Keamanan Pra-Peluncuran', en: 'Pre-Launch Security Testing' },
        description: {
          id: 'Penetration testing atas aplikasi dan API oleh tim cyber security DF18.',
          en: 'Penetration testing of apps and APIs by DF18’s cyber security team.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Onboarding nasabah yang lebih cepat dan tanpa kertas',
        en: 'Faster, paperless customer onboarding',
      },
      {
        id: 'Pengalaman digital yang menjaga keterlibatan nasabah',
        en: 'Digital journeys that keep customers engaged',
      },
      {
        id: 'Kanal yang terhubung secara aman dengan sistem inti',
        en: 'Channels securely connected to your core',
      },
      {
        id: 'Aspek keamanan dan kepatuhan tertangani sebelum peluncuran',
        en: 'Security and compliance addressed before launch',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah kanal digital dapat dibangun di atas sistem core banking yang sudah ada?',
          en: 'Can you build on top of our existing core banking system?',
        },
        answer: {
          id: 'Umumnya bisa, melalui API atau lapisan integrasi. Kami meninjau kemampuan integrasi sistem inti Anda pada tahap asesmen.',
          en: 'Typically, yes — through APIs or an integration layer. We review your core’s integration capabilities during the assessment.',
        },
      },
      {
        question: {
          id: 'Apakah DF18 mendukung integrasi e-KYC?',
          en: 'Do you support e-KYC integration?',
        },
        answer: {
          id: 'Ya, kami dapat mengintegrasikan onboarding digital dengan layanan verifikasi identitas sesuai ketentuan yang berlaku. Penyedia layanan dan alurnya ditentukan pada tahap desain.',
          en: 'Yes. We can integrate digital onboarding with identity verification services in line with applicable requirements. The specific providers and flow are defined during design.',
        },
      },
      {
        question: {
          id: 'Berapa biaya membangun aplikasi mobile banking?',
          en: 'How much does it cost to build a mobile banking app?',
        },
        answer: {
          id: 'Biayanya bergantung pada fitur, integrasi, kebutuhan keamanan, serta apakah aplikasi dibangun dari awal atau mengembangkan aplikasi yang sudah ada. Hubungi kami untuk diskusi penentuan ruang lingkup.',
          en: 'Cost depends on features, integrations, security requirements, and whether you build from scratch or extend an existing app. Contact us for a scoping discussion.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
  {
    pillar: 'core-banking',
    slug: 'banking-security-compliance',
    order: 4,
    icon: 'shield-check',
    name: { id: 'Keamanan & Kepatuhan Perbankan', en: 'Banking Security & Compliance' },
    headline: {
      id: 'Keamanan dan Kepatuhan yang Dirancang untuk Perbankan',
      en: 'Security and Compliance Built for Banking',
    },
    summary: {
      id: 'Selaraskan tata kelola TI dan ketahanan siber bank Anda dengan regulasi OJK, PCI DSS, dan UU PDP — didukung layanan SOC dan pengujian keamanan DF18.',
      en: 'Align your bank’s IT governance and cyber resilience with OJK rules, PCI DSS, and the PDP Law — backed by DF18’s SOC and security testing.',
    },
    body: [
      {
        id: 'Bank beroperasi di bawah tuntutan teknologi dan keamanan yang termasuk paling ketat di antara industri lainnya. Regulasi seperti POJK 11/POJK.03/2022 tentang Penyelenggaraan Teknologi Informasi oleh Bank Umum dan SEOJK 29/SEOJK.03/2022 tentang Ketahanan dan Keamanan Siber bagi Bank Umum, bersama PCI DSS untuk data kartu pembayaran dan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, menuntut lebih dari sekadar kebijakan di atas kertas — melainkan kontrol yang dapat dibuktikan.',
        en: 'Banks face some of the most demanding technology and security expectations of any industry. Regulations such as POJK 11/POJK.03/2022 on the implementation of information technology by commercial banks and SEOJK 29/SEOJK.03/2022 on cyber resilience and security for commercial banks, together with PCI DSS for payment card data and Law No. 27 of 2022 on Personal Data Protection, require more than policies on paper — they require demonstrable controls.',
      },
      {
        id: 'DF18 memadukan pemahaman regulasi dengan kapabilitas keamanan yang teruji di lapangan. Kami membantu menilai kesenjangan, memperkuat tata kelola dan kontrol, serta menyiapkan bukti untuk audit — didukung layanan Security Operations Center, vulnerability assessment, dan penetration testing DF18. Sistem manajemen keamanan informasi kami sendiri telah tersertifikasi ISO/IEC 27001, sehingga kami menerapkan disiplin yang sama dengan yang kami rekomendasikan.',
        en: 'DF18 combines regulatory understanding with hands-on security capability. We help you assess gaps, strengthen governance and controls, and prepare evidence for audits — backed by DF18’s Security Operations Center, vulnerability assessment, and penetration testing services. Our own information security management system is certified to ISO/IEC 27001, so we apply the same discipline we recommend.',
      },
    ],
    features: [
      {
        title: { id: 'Asesmen Kesenjangan Regulasi', en: 'Regulatory Gap Assessment' },
        description: {
          id: 'Peninjauan praktik TI dan keamanan Anda terhadap ketentuan OJK yang berlaku.',
          en: 'Review of your IT and security practices against applicable OJK provisions.',
        },
      },
      {
        title: { id: 'Program Ketahanan Siber', en: 'Cyber Resilience Program' },
        description: {
          id: 'Penguatan kapabilitas identifikasi, proteksi, deteksi, respons, dan pemulihan siber.',
          en: 'Strengthening your capabilities to identify, protect, detect, respond, and recover.',
        },
      },
      {
        title: { id: 'Kesiapan PCI DSS', en: 'PCI DSS Readiness' },
        description: {
          id: 'Analisis kesenjangan dan dukungan remediasi untuk lingkungan yang memproses data kartu.',
          en: 'Gap analysis and remediation support for environments that handle card data.',
        },
      },
      {
        title: { id: 'Pelindungan Data Pribadi', en: 'Personal Data Protection' },
        description: {
          id: 'Kontrol dan proses untuk mendukung kepatuhan terhadap UU Pelindungan Data Pribadi.',
          en: 'Controls and processes that support compliance with Indonesia’s PDP Law.',
        },
      },
      {
        title: { id: 'Pengujian & Pemantauan Keamanan', en: 'Security Testing & Monitoring' },
        description: {
          id: 'Vulnerability assessment, penetration testing, dan pemantauan SOC 24/7 dari DF18.',
          en: 'Vulnerability assessment, penetration testing, and 24/7 SOC monitoring from DF18.',
        },
      },
      {
        title: { id: 'Dukungan Audit & Pelaporan', en: 'Audit & Reporting Support' },
        description: {
          id: 'Dokumentasi dan bukti untuk mendukung audit internal, eksternal, maupun regulator.',
          en: 'Documentation and evidence to support internal, external, and regulatory audits.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Visibilitas yang jelas atas kesenjangan dan prioritas kepatuhan',
        en: 'Clear visibility of compliance gaps and priorities',
      },
      {
        id: 'Kontrol yang terdokumentasi dan siap diaudit',
        en: 'Controls that are documented and audit-ready',
      },
      {
        id: 'Ketahanan siber yang lebih kuat di seluruh bank',
        en: 'Stronger cyber resilience across the bank',
      },
      {
        id: 'Satu mitra untuk kepatuhan sekaligus operasi keamanan',
        en: 'One partner for both compliance and security operations',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah layanan ini juga berlaku untuk BPR, selain bank umum?',
          en: 'Do these services apply to BPRs as well as commercial banks?',
        },
        answer: {
          id: 'Ya. Ketentuan regulasi berbeda menurut jenis institusi, sehingga kami menyesuaikan ruang lingkup dengan ketentuan yang berlaku bagi bank Anda.',
          en: 'Yes. Regulatory requirements differ by type of institution, so we tailor the scope to the provisions that apply to your bank.',
        },
      },
      {
        question: {
          id: 'Apakah DF18 dapat memberikan sertifikasi PCI DSS atau ISO/IEC 27001?',
          en: 'Can DF18 certify us for PCI DSS or ISO/IEC 27001?',
        },
        answer: {
          id: 'Sertifikasi diterbitkan oleh lembaga yang berwenang dan terakreditasi. DF18 membantu Anda mempersiapkannya — melalui asesmen kesenjangan, dukungan remediasi, dan penyiapan bukti — agar Anda dapat menjalani proses sertifikasi dengan lebih siap.',
          en: 'Certification is issued by accredited, authorized bodies. DF18 helps you prepare — through gap assessment, remediation support, and evidence readiness — so you can approach certification well prepared.',
        },
      },
      {
        question: {
          id: 'Bagaimana layanan ini terhubung dengan layanan cyber security DF18?',
          en: 'How does this connect with DF18’s cyber security services?',
        },
        answer: {
          id: 'Kepatuhan membutuhkan kontrol yang berjalan secara operasional. Layanan SOC, MDR, vulnerability assessment, dan penetration testing kami menyediakan pemantauan dan pengujian yang dapat mendukung program kepatuhan Anda.',
          en: 'Compliance depends on controls that actually operate. Our SOC, MDR, vulnerability assessment, and penetration testing services provide the monitoring and testing that can support your compliance program.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
  {
    pillar: 'core-banking',
    slug: 'managed-banking-operations',
    order: 5,
    icon: 'server-cog',
    name: { id: 'Pengelolaan Operasional Core Banking', en: 'Managed Core Operations' },
    headline: {
      id: 'Sistem Inti Tetap Berjalan, Anda Fokus pada Nasabah',
      en: 'Keep Your Core Running While You Focus on Customers',
    },
    summary: {
      id: 'Pengelolaan aplikasi, pemantauan, optimasi kinerja, uji DR, dan dukungan 24/7 untuk platform core banking Anda.',
      en: 'Application management, monitoring, performance tuning, DR drills, and 24/7 support for your core banking platform.',
    },
    body: [
      {
        id: 'Go-live hanyalah permulaan. Sistem core banking harus tetap tersedia, berkinerja baik saat beban puncak, dan mampu beradaptasi dengan produk baru maupun perubahan regulasi — sementara tim TI internal harus membagi perhatian ke banyak prioritas lain.',
        en: 'Go-live is only the beginning. A core banking system must stay available, perform under peak loads, and adapt to new products and regulatory changes — while internal IT teams juggle many other priorities.',
      },
      {
        id: 'Layanan Pengelolaan Operasional Core Banking dari DF18 menangani operasional harian platform core banking Anda: pengelolaan aplikasi, pemantauan proaktif, optimasi kinerja, dukungan proses end-of-day, serta uji disaster recovery secara berkala, dengan dukungan sepanjang waktu. Tingkat layanan ditetapkan bersama Anda dan dilaporkan secara transparan, dan operasional dijalankan dengan memperhatikan ketentuan OJK terkait kelangsungan usaha dan manajemen risiko TI.',
        en: 'DF18’s Managed Core Operations service takes on the day-to-day running of your core banking platform: application management, proactive monitoring, performance tuning, end-of-day processing support, and regular disaster recovery drills, with round-the-clock support. Service levels are defined with you and reported transparently, and operations take into account OJK provisions on business continuity and IT risk management.',
      },
    ],
    features: [
      {
        title: { id: 'Pengelolaan Aplikasi', en: 'Application Management' },
        description: {
          id: 'Perubahan konfigurasi, patching, dan manajemen rilis untuk platform inti Anda.',
          en: 'Configuration changes, patching, and release management for your core platform.',
        },
      },
      {
        title: { id: 'Pemantauan & Dukungan 24/7', en: '24/7 Monitoring & Support' },
        description: {
          id: 'Pemantauan dan dukungan berkelanjutan untuk mendeteksi dan menyelesaikan masalah sejak dini.',
          en: 'Continuous monitoring and support to detect and resolve issues early.',
        },
      },
      {
        title: { id: 'Optimasi Kinerja', en: 'Performance Tuning' },
        description: {
          id: 'Optimasi basis data dan aplikasi agar transaksi tetap responsif saat beban tinggi.',
          en: 'Database and application optimization to keep transactions responsive under load.',
        },
      },
      {
        title: { id: 'Dukungan Batch & End-of-Day', en: 'Batch & End-of-Day Support' },
        description: {
          id: 'Pengawasan proses end-of-day dan batch agar berjalan sesuai jadwal.',
          en: 'Oversight of end-of-day and batch processes to keep schedules on track.',
        },
      },
      {
        title: { id: 'Uji Disaster Recovery', en: 'Disaster Recovery Drills' },
        description: {
          id: 'Uji DR terencana untuk memvalidasi prosedur dan kesiapan pemulihan.',
          en: 'Planned DR tests that validate your recovery procedures and readiness.',
        },
      },
      {
        title: { id: 'Laporan Layanan', en: 'Service Reporting' },
        description: {
          id: 'Laporan berkala mengenai ketersediaan, insiden, kapasitas, dan tindakan perbaikan.',
          en: 'Regular reports on availability, incidents, capacity, and improvement actions.',
        },
      },
    ],
    outcomes: [
      {
        id: 'Operasional core banking yang stabil dan andal',
        en: 'Stable, dependable core banking operations',
      },
      {
        id: 'Beban operasional tim TI internal yang berkurang',
        en: 'Less operational burden on internal IT teams',
      },
      {
        id: 'Kesiapan pemulihan yang teruji melalui uji DR berkala',
        en: 'Recovery readiness tested through regular DR drills',
      },
      {
        id: 'Tingkat layanan dan pelaporan yang transparan',
        en: 'Transparent service levels and reporting',
      },
    ],
    faqs: [
      {
        question: {
          id: 'Apakah DF18 dapat mengelola sistem core banking yang tidak diimplementasikan oleh DF18?',
          en: 'Can you manage a core banking system that DF18 did not implement?',
        },
        answer: {
          id: 'Hal ini dapat dipertimbangkan setelah asesmen teknis terhadap platform, dokumentasi, dan prosedur operasional yang berjalan saat ini.',
          en: 'This can be considered after a technical assessment of the platform, its documentation, and current operating procedures.',
        },
      },
      {
        question: {
          id: 'Siapa yang tetap bertanggung jawab atas sistem?',
          en: 'Who remains accountable for the system?',
        },
        answer: {
          id: 'Tanggung jawab akhir tetap berada pada bank Anda. Kami beroperasi berdasarkan pembagian peran, prosedur, dan tingkat layanan yang disepakati, dengan tim Anda tetap memegang fungsi pengawasan.',
          en: 'Ultimate accountability remains with your bank. We operate under agreed roles, procedures, and service levels, with your team retaining oversight.',
        },
      },
      {
        question: {
          id: 'Bagaimana tingkat layanan ditetapkan?',
          en: 'How are service levels defined?',
        },
        answer: {
          id: 'Tingkat layanan disepakati berdasarkan kebutuhan operasional, tingkat kekritisan, dan anggaran Anda, lalu dituangkan dalam perjanjian layanan. Hubungi kami untuk mendiskusikan kebutuhan Anda.',
          en: 'Service levels are agreed based on your operational needs, criticality, and budget, and documented in the service agreement. Contact us to discuss your requirements.',
        },
      },
    ],
    reviewNote,
    draft: true,
  },
]
