import type { PageInput } from '../../blocks'
import { html } from '../html'

/**
 * Adapted from the DF18-CSIRT privacy policy (last updated 21 May 2025) for the unified DF18 site.
 * Draft: needs DF18 legal review before publication.
 */
/**
 * "Visitor analytics" subsection of the privacy policy (Phase 6), inserted before section 3. Also
 * added to existing databases by the `privacy policy: visitor analytics` data migration.
 */
export const privacyAnalyticsHtml = {
  id: `<h3>Analitik pengunjung</h3>
<p>Kami mengukur penggunaan Situs Web dengan sistem analitik milik kami sendiri yang berjalan di server kami, bukan layanan pihak ketiga:</p>
<ul>
<li>Tidak menggunakan cookie, <em>local storage</em>, atau penyimpanan lain di perangkat Anda.</li>
<li>Alamat IP Anda hanya dipakai sesaat untuk membuat pengenal anonim harian (hash dengan kunci acak yang dihapus setelah 48 jam), menentukan negara, dan menyaring trafik internal. Alamat IP tidak disimpan.</li>
<li>Yang dicatat: halaman yang dibuka (tanpa parameter URL), domain situs perujuk, parameter kampanye UTM, negara, jenis perangkat, jenis browser dan sistem operasi, waktu aktif di halaman, klik ke situs lain, serta event seperti pengiriman formulir. Untuk event, yang dicatat hanya pilihan kategori (misalnya topik pesan, kategori tiket, tingkat dampak, atau nilai penilaian), tidak pernah isi formulir.</li>
<li>Data kunjungan rinci dihapus otomatis paling lama 90 hari; yang disimpan lebih lama hanya angka agregat.</li>
<li>Jika browser Anda mengirim sinyal <em>Global Privacy Control</em> (GPC), kunjungan Anda tidak dicatat.</li>
</ul>
<p>Data negara menggunakan IP Geolocation by <a href="https://db-ip.com">DB-IP</a>.</p>
`,
  en: `<h3>Visitor analytics</h3>
<p>We measure use of the Website with our own analytics system running on our servers, not a third-party service:</p>
<ul>
<li>No cookies, local storage, or other storage on your device.</li>
<li>Your IP address is only used momentarily to create an anonymous daily identifier (a hash with a random key that is deleted after 48 hours), to determine your country, and to filter internal traffic. The IP address is not stored.</li>
<li>What we record: the pages you open (without URL parameters), the referring site's domain, UTM campaign parameters, country, device type, browser and operating system family, active time on a page, clicks to other sites, and events such as form submissions. For events we record only the selected category (for example the message topic, ticket category, impact level, or rating), never the form contents.</li>
<li>Detailed visit data is deleted automatically within at most 90 days; only aggregate numbers are kept longer.</li>
<li>If your browser sends a Global Privacy Control (GPC) signal, your visit is not recorded.</li>
</ul>
<p>Country data uses IP Geolocation by <a href="https://db-ip.com">DB-IP</a>.</p>
`,
}

export const privacyPage: PageInput = {
  site: 'corporate',
  slug: 'privacy-policy',
  title: { id: 'Kebijakan Privasi', en: 'Privacy Policy' },
  seo: {
    description: {
      id: 'Bagaimana PT Duta Firza Mulia (DF18), termasuk DF18-CSIRT, mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi Anda.',
      en: 'How PT Duta Firza Mulia (DF18), including DF18-CSIRT, collects, uses, stores, and protects your personal data.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'Legal', en: 'Legal' },
        title: { id: 'Kebijakan Privasi', en: 'Privacy Policy' },
        description: {
          id: 'Kebijakan Privasi dan Penggunaan Data untuk df18.co.id dan csirt.df18.co.id.',
          en: 'Privacy and Data Usage Policy for df18.co.id and csirt.df18.co.id.',
        },
        draft: true,
      },
    },
    {
      id: 'policy',
      type: 'richText',
      data: {
        content: html(
          `
<p><strong>Terakhir diperbarui: 15 Oktober 2026</strong></p>
<p>Selamat datang di DF18. PT Duta Firza Mulia (“DF18” atau “kami”), termasuk tim tanggap insiden keamanan sibernya, DF18-CSIRT, menghargai kepercayaan Anda dan berkomitmen melindungi informasi pribadi Anda. Kebijakan Privasi dan Penggunaan Data ini menjelaskan bagaimana kami mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi Anda ketika Anda menggunakan situs web kami, <a href="https://df18.co.id">https://df18.co.id</a> dan <a href="https://csirt.df18.co.id">https://csirt.df18.co.id</a> (bersama-sama disebut “Situs Web”).</p>
<p>Pengendali data pribadi yang diproses melalui Situs Web adalah PT Duta Firza Mulia (DF18), termasuk DF18-CSIRT.</p>
<p>Dengan mengakses atau menggunakan Situs Web kami, Anda menyatakan persetujuan Anda atas praktik yang dijelaskan dalam kebijakan ini.</p>

<h2>1. Dasar Hukum</h2>
<p>Kebijakan ini disusun berdasarkan:</p>
<ul>
<li>Undang-Undang Nomor 11 Tahun 2008 tentang Informasi dan Transaksi Elektronik (UU ITE) sebagaimana telah diubah dengan Undang-Undang Nomor 19 Tahun 2016.</li>
<li>Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).</li>
<li>Peraturan perundang-undangan lain yang berlaku terkait pelindungan data pribadi di Indonesia.</li>
</ul>

<h2>2. Informasi yang Kami Kumpulkan</h2>
<p>Kami dapat mengumpulkan jenis informasi berikut ketika Anda berinteraksi dengan Situs Web kami:</p>
<h3>Data pribadi yang Anda berikan secara sukarela</h3>
<ul>
<li><strong>Informasi Identitas:</strong> Nama lengkap, alamat e-mail, nomor telepon, alamat fisik, dan informasi kontak lain yang Anda berikan saat mendaftarkan akun, mengisi formulir, atau menghubungi kami.</li>
<li><strong>Isi Formulir dan Laporan:</strong> Informasi yang Anda kirimkan melalui formulir kami — termasuk formulir kontak, laporan insiden siber, dan tiket dukungan — beserta lampiran atau bukti yang Anda sertakan (misalnya screenshot, nama domain, URL, atau header e-mail). Laporan insiden dan tiket dukungan dapat memuat informasi tentang pihak ketiga atau sistem yang Anda kelola; mohon hanya bagikan informasi yang diperlukan untuk menangani laporan tersebut.</li>
<li><strong>Informasi Akun:</strong> Jika Anda membuat akun untuk mengirim dan memantau tiket dukungan, kami memproses detail akun Anda serta riwayat tiket dan komunikasi Anda dengan kami.</li>
<li><strong>Informasi Demografis:</strong> Usia, jenis kelamin, preferensi, atau data lain yang Anda berikan secara sukarela.</li>
</ul>
<h3>Data yang kami kumpulkan secara otomatis</h3>
<ul>
<li><strong>Data Penggunaan:</strong> Informasi tentang cara Anda menggunakan Situs Web kami, seperti halaman yang Anda kunjungi, waktu yang Anda habiskan di Situs Web, tautan yang Anda klik, dan aktivitas lainnya. Kami mengumpulkan data ini menggunakan analitik pihak pertama yang ramah privasi dan tidak menggunakan cookie pelacak. Kami tidak menggunakan layanan analitik pihak ketiga maupun pelacak iklan.</li>
<li><strong>Data Perangkat:</strong> Informasi tentang perangkat yang Anda gunakan untuk mengakses Situs Web kami, seperti alamat IP, jenis browser, sistem operasi, pengenal unik perangkat, dan pengaturan bahasa.</li>
<li><strong>Data Lokasi:</strong> Jika Anda memberikan izin, kami dapat mengumpulkan informasi lokasi geografis Anda.</li>
<li><strong>Cookie:</strong> Kami hanya menggunakan cookie esensial yang diperlukan agar Situs Web berfungsi, misalnya cookie yang menjaga Anda tetap masuk ke akun Anda dan mengamankan sesi Anda. Kami tidak menggunakan cookie pelacak maupun cookie iklan, dan analitik kami tidak bergantung pada cookie. Anda dapat mengelola cookie melalui pengaturan browser; namun, memblokir cookie esensial dapat membuat Anda tidak dapat masuk ke akun.</li>
</ul>

${privacyAnalyticsHtml.id}<h2>3. Cara Kami Menggunakan Informasi Anda</h2>
<p>Kami menggunakan informasi yang kami kumpulkan untuk berbagai tujuan, termasuk:</p>
<ul>
<li><strong>Menyediakan dan Meningkatkan Layanan:</strong> Untuk mengelola akun Anda, menyediakan layanan atau informasi yang Anda minta, menangani pertanyaan, laporan insiden siber, dan tiket dukungan Anda, serta meningkatkan fungsionalitas Situs Web kami.</li>
<li><strong>Komunikasi:</strong> Untuk mengirimkan notifikasi, pembaruan, buletin, informasi promosi, atau tanggapan atas pertanyaan Anda.</li>
<li><strong>Personalisasi Pengalaman:</strong> Untuk menyesuaikan konten dan penawaran yang relevan dengan minat Anda.</li>
<li><strong>Analitik dan Riset:</strong> Untuk memahami cara pengguna berinteraksi dengan Situs Web kami, melakukan analisis statistik, serta mengembangkan produk atau layanan baru.</li>
<li><strong>Keamanan dan Pencegahan Penipuan:</strong> Untuk mendeteksi, mencegah, dan memberantas penipuan, penyalahgunaan, atau aktivitas ilegal lainnya, serta menjaga keamanan sistem dan data kami.</li>
<li><strong>Kepatuhan Hukum:</strong> Untuk memenuhi kewajiban hukum yang berlaku, termasuk persyaratan pelaporan dan audit.</li>
</ul>

<h2>4. Pengungkapan Informasi kepada Pihak Ketiga</h2>
<p>Kami tidak akan menjual, menyewakan, atau memperdagangkan data pribadi Anda kepada pihak ketiga tanpa persetujuan Anda, kecuali dalam situasi berikut:</p>
<ul>
<li><strong>Penyedia Layanan:</strong> Kami dapat membagikan informasi kepada penyedia layanan pihak ketiga yang membantu kami mengoperasikan Situs Web atau menyediakan layanan, seperti penyedia hosting, infrastruktur, dan layanan e-mail. Pihak ketiga tersebut terikat kewajiban kerahasiaan dan hanya diizinkan menggunakan informasi Anda sejauh diperlukan untuk menyediakan layanan tersebut.</li>
<li><strong>Koordinasi Penanganan Insiden:</strong> Sebagaimana dijelaskan dalam dokumen RFC 2350 DF18-CSIRT, DF18-CSIRT dapat bekerja sama dan berbagi informasi dengan CSIRT atau organisasi lain dalam lingkup keamanan siber untuk menangani insiden. Pembagian tersebut dibatasi pada informasi yang diperlukan untuk penanganan insiden, dan informasi tersebut diperlakukan secara rahasia.</li>
<li><strong>Kewajiban Hukum:</strong> Kami dapat mengungkapkan informasi Anda jika diwajibkan oleh hukum, perintah pengadilan, atau permintaan pemerintah yang sah.</li>
<li><strong>Perlindungan Hak:</strong> Kami dapat mengungkapkan informasi untuk melindungi hak, properti, atau keselamatan DF18 (termasuk DF18-CSIRT), pengguna kami, atau publik.</li>
<li><strong>Pengalihan Usaha:</strong> Dalam hal terjadi penggabungan, pengambilalihan, restrukturisasi, atau penjualan aset, data pribadi Anda dapat dialihkan sebagai bagian dari transaksi tersebut. Kami akan memberi tahu Anda sebelum data pribadi Anda dialihkan dan tunduk pada kebijakan privasi yang berbeda.</li>
<li><strong>Dengan Persetujuan Anda:</strong> Kami dapat mengungkapkan informasi Anda kepada pihak ketiga dengan persetujuan eksplisit Anda.</li>
</ul>

<h2>5. Penyimpanan dan Pelindungan Data</h2>
<p>Kami menerapkan langkah-langkah keamanan teknis, organisasi, dan fisik yang wajar untuk melindungi data pribadi Anda dari akses, penggunaan, pengungkapan, perubahan, atau perusakan yang tidak sah. Langkah-langkah tersebut meliputi, namun tidak terbatas pada:</p>
<ul>
<li>Enkripsi data saat transmisi dan penyimpanan.</li>
<li>Kontrol akses yang ketat terhadap data pribadi.</li>
<li>Audit keamanan dan pemantauan sistem secara berkala.</li>
<li>Pelatihan kesadaran keamanan bagi staf kami.</li>
</ul>
<p>Meskipun kami berupaya melindungi data Anda, perlu diingat bahwa tidak ada metode transmisi data melalui internet atau metode penyimpanan elektronik yang sepenuhnya aman. Oleh karena itu, kami tidak dapat menjamin keamanan data Anda secara mutlak.</p>
<p>Data pribadi Anda akan disimpan selama diperlukan untuk memenuhi tujuan yang diuraikan dalam Kebijakan ini, atau sebagaimana diwajibkan oleh hukum yang berlaku.</p>

<h2>6. Hak Anda sebagai Subjek Data Pribadi</h2>
<p>Berdasarkan UU PDP, Anda memiliki hak-hak tertentu atas data pribadi Anda, antara lain:</p>
<ul>
<li><strong>Hak Memperoleh Informasi:</strong> Memperoleh informasi tentang kejelasan identitas, dasar kepentingan hukum, tujuan permintaan dan penggunaan data pribadi, serta akuntabilitas pihak yang meminta data pribadi.</li>
<li><strong>Hak Akses:</strong> Mengakses dan memperoleh salinan data pribadi Anda yang kami simpan.</li>
<li><strong>Hak Pembetulan:</strong> Meminta pembetulan atas kesalahan atau ketidakakuratan data pribadi Anda.</li>
<li><strong>Hak Penghapusan/Pemusnahan:</strong> Meminta penghapusan atau pemusnahan data pribadi Anda dalam keadaan tertentu.</li>
<li><strong>Hak Pembatasan Pemrosesan:</strong> Meminta pembatasan pemrosesan data pribadi Anda dalam keadaan tertentu.</li>
<li><strong>Hak Menarik Persetujuan:</strong> Menarik kembali persetujuan Anda atas pemrosesan data pribadi kapan saja, tanpa memengaruhi keabsahan pemrosesan yang didasarkan pada persetujuan sebelum penarikan tersebut.</li>
<li><strong>Hak Mengajukan Keberatan:</strong> Mengajukan keberatan atas pemrosesan data pribadi Anda.</li>
<li><strong>Hak Portabilitas Data:</strong> Memperoleh data pribadi Anda dalam format yang terstruktur, umum digunakan, dan dapat dibaca oleh mesin, serta mengirimkannya kepada Pengendali Data Pribadi lain.</li>
</ul>
<p>Untuk menggunakan hak-hak tersebut, silakan hubungi kami melalui informasi kontak di bagian akhir kebijakan ini. Kami akan memproses permintaan Anda sesuai dengan hukum yang berlaku.</p>

<h2>7. Tautan Pihak Ketiga</h2>
<p>Situs Web kami dapat memuat tautan ke situs web pihak ketiga. Kami tidak bertanggung jawab atas praktik privasi atau konten situs web pihak ketiga tersebut. Kami menganjurkan Anda untuk membaca kebijakan privasi setiap situs web yang Anda kunjungi.</p>

<h2>8. Perubahan Kebijakan Privasi</h2>
<p>Kami dapat memperbarui Kebijakan Privasi dan Penggunaan Data ini dari waktu ke waktu untuk mencerminkan perubahan praktik kami atau ketentuan hukum. Kami akan memberitahukan perubahan yang signifikan dengan memublikasikan versi terbaru di Situs Web kami beserta tanggal “Terakhir diperbarui” yang baru. Kami menganjurkan Anda untuk meninjau kebijakan ini secara berkala.</p>

<h2>9. Hubungi Kami</h2>
<p>Jika Anda memiliki pertanyaan, komentar, atau kekhawatiran mengenai Kebijakan Privasi dan Penggunaan Data ini atau praktik pengelolaan data kami, atau ingin menggunakan hak Anda, silakan hubungi kami:</p>
<ul>
<li>Umum: <a href="mailto:info@df18.co.id">info@df18.co.id</a></li>
<li>DF18-CSIRT: <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a></li>
<li>Telepon: <a href="tel:+622139731540">+62 21 3973 1540</a></li>
<li>Alamat: PT Duta Firza Mulia, Bakrie Tower Lt. 18, Jl. Epicentrum Utama Raya No. 2, Kuningan, Setiabudi, Jakarta Selatan 12940</li>
</ul>
`,
          `
<p><strong>Last updated: 15 October 2026</strong></p>
<p>Welcome to DF18. PT Duta Firza Mulia (“DF18”, “we”, “us”), including its computer security incident response team, DF18-CSIRT, values your trust and is committed to protecting your personal information. This Privacy and Data Usage Policy describes how we collect, use, store, and protect your personal data when you use our websites, <a href="https://df18.co.id">https://df18.co.id</a> and <a href="https://csirt.df18.co.id">https://csirt.df18.co.id</a> (together, the “Website”).</p>
<p>The data controller for personal data processed through the Website is PT Duta Firza Mulia (DF18), including DF18-CSIRT.</p>
<p>By accessing or using our Website, you signify your consent to the practices described in this policy.</p>

<h2>1. Legal Basis</h2>
<p>This policy is prepared based on:</p>
<ul>
<li>Law Number 11 of 2008 concerning Electronic Information and Transactions (UU ITE) as amended by Law Number 19 of 2016.</li>
<li>Law Number 27 of 2022 concerning Personal Data Protection (UU PDP).</li>
<li>Other applicable laws and regulations related to personal data protection in Indonesia.</li>
</ul>

<h2>2. Information We Collect</h2>
<p>We may collect the following types of information when you interact with our Website:</p>
<h3>Personal data you voluntarily provide</h3>
<ul>
<li><strong>Identifying Information:</strong> Full name, email address, phone number, physical address, and other contact information that you provide when registering for an account, filling out a form, or contacting us.</li>
<li><strong>Form and Report Content:</strong> The information you submit through our forms — including the contact form, cyber incident reports, and support tickets — together with any attachments or evidence you choose to include (for example screenshots, domain names, URLs, or email headers). Incident reports and support tickets may contain information about third parties or about systems you manage; please share only what is necessary to handle the report.</li>
<li><strong>Account Information:</strong> If you create an account to submit and track support tickets, we process your account details and the history of your tickets and communications with us.</li>
<li><strong>Demographic Information:</strong> Age, gender, preferences, or other data that you voluntarily provide.</li>
</ul>
<h3>Data we collect automatically</h3>
<ul>
<li><strong>Usage Data:</strong> Information about how you use our Website, such as the pages you visit, time spent on the Website, the links you click, and other activity. We collect this data with first-party, privacy-friendly analytics that do not use tracking cookies. We do not use third-party analytics services or advertising trackers.</li>
<li><strong>Device Data:</strong> Information about the device you use to access our Website, such as your IP address, browser type, operating system, unique device identifier, and language settings.</li>
<li><strong>Location Data:</strong> If you give us permission, we may collect your geographic location information.</li>
<li><strong>Cookies:</strong> We use only essential cookies that are necessary for the Website to function, such as cookies that keep you signed in to your account and secure your session. We do not use tracking or advertising cookies, and our analytics do not rely on cookies. You can manage cookies through your browser settings; however, blocking essential cookies may prevent you from signing in.</li>
</ul>

${privacyAnalyticsHtml.en}<h2>3. How We Use Your Information</h2>
<p>We use the information we collect for a variety of purposes, including:</p>
<ul>
<li><strong>Providing and Improving the Service:</strong> To manage your account, provide the services or information you request, handle your enquiries, cyber incident reports, and support tickets, and improve the functionality of our Website.</li>
<li><strong>Communications:</strong> To send you notifications, updates, newsletters, promotional information, or responses to your inquiries.</li>
<li><strong>Personalizing the Experience:</strong> To tailor content and offers relevant to your interests.</li>
<li><strong>Analytics and Research:</strong> To understand how users interact with our Website, perform statistical analysis, and develop new products or services.</li>
<li><strong>Security and Fraud Prevention:</strong> To detect, prevent, and combat fraud, abuse, or other illegal activity, and to maintain the security of our systems and data.</li>
<li><strong>Legal Compliance:</strong> To comply with applicable legal obligations, including reporting and auditing requirements.</li>
</ul>

<h2>4. Disclosure of Information to Third Parties</h2>
<p>We will not sell, rent, or trade your personal data to third parties without your consent, except in the following situations:</p>
<ul>
<li><strong>Service Providers:</strong> We may share information with third-party service providers who assist us in operating our Website or providing services, such as hosting, infrastructure, and email service providers. These third parties are bound by confidentiality obligations and are permitted to use your information only to the extent necessary to provide those services.</li>
<li><strong>Incident Coordination:</strong> As described in the DF18-CSIRT RFC 2350 document, DF18-CSIRT may cooperate and share information with other CSIRTs or organizations in the cyber security field in order to handle incidents. Such sharing is limited to the information necessary to handle the incident, and that information is treated as confidential.</li>
<li><strong>Legal Obligations:</strong> We may disclose your information if required to do so by law, court order, or valid governmental request.</li>
<li><strong>Protection of Rights:</strong> We may disclose information to protect the rights, property, or safety of DF18 (including DF18-CSIRT), our users, or the public.</li>
<li><strong>Business Transfers:</strong> In the event of a merger, acquisition, restructuring, or asset sale, your personal data may be transferred as part of the transaction. We will notify you before your personal data is transferred and becomes subject to a different privacy policy.</li>
<li><strong>With Your Consent:</strong> We may disclose your information to third parties with your explicit consent.</li>
</ul>

<h2>5. Data Storage and Protection</h2>
<p>We implement reasonable technical, organizational, and physical security measures to protect your personal data from unauthorized access, use, disclosure, alteration, or destruction. These include, but are not limited to:</p>
<ul>
<li>Encryption of data during transmission and storage.</li>
<li>Strict access controls to personal data.</li>
<li>Regular security audits and system monitoring.</li>
<li>Security awareness training for our staff.</li>
</ul>
<p>While we strive to protect your data, remember that no method of data transmission over the internet, or method of electronic storage, is completely secure. Therefore, we cannot guarantee the absolute security of your data.</p>
<p>Your personal data will be retained for as long as necessary to fulfill the purposes outlined in this Policy, or as required by applicable law.</p>

<h2>6. Your Rights as a Personal Data Owner</h2>
<p>Under the PDP Law, you have certain rights regarding your personal data, including:</p>
<ul>
<li><strong>Right to Obtain Information:</strong> Obtain information about the clarity of identity, the basis of the legal interest, the purpose of the request and use of the personal data, and the accountability of the party requesting the personal data.</li>
<li><strong>Right to Access:</strong> Access and obtain a copy of the personal data we hold about you.</li>
<li><strong>Right to Rectification:</strong> Request correction of any errors or inaccuracies in your personal data.</li>
<li><strong>Right to Erasure/Destruction:</strong> Request the deletion or destruction of your personal data under certain circumstances.</li>
<li><strong>Right to Restrict Processing:</strong> Request the restriction of the processing of your personal data under certain circumstances.</li>
<li><strong>Right to Withdraw Consent:</strong> Withdraw your consent to the processing of your personal data at any time, without prejudice to the lawfulness of processing based on consent prior to withdrawal.</li>
<li><strong>Right to Object:</strong> Object to the processing of your personal data.</li>
<li><strong>Right to Data Portability:</strong> Obtain your personal data in a structured, commonly used and machine-readable format, and transfer it to another Data Controller.</li>
</ul>
<p>To exercise these rights, please contact us using the contact information provided at the bottom of this policy. We will process your request in accordance with applicable law.</p>

<h2>7. Third Party Links</h2>
<p>Our Website may contain links to third party websites. We are not responsible for the privacy practices or content of those third party websites. We encourage you to read the privacy policies of each website you visit.</p>

<h2>8. Changes to the Privacy Policy</h2>
<p>We may update this Privacy and Data Usage Policy from time to time to reflect changes in our practices or legal requirements. We will notify you of significant changes by posting the most recent version on our Website with a revised “Last updated” date. We encourage you to review this policy periodically.</p>

<h2>9. Contact Us</h2>
<p>If you have any questions, comments, or concerns about this Privacy and Data Usage Policy or our data practices, or wish to exercise your rights, please contact us:</p>
<ul>
<li>General: <a href="mailto:info@df18.co.id">info@df18.co.id</a></li>
<li>DF18-CSIRT: <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a></li>
<li>Phone: <a href="tel:+622139731540">+62 21 3973 1540</a></li>
<li>Address: PT Duta Firza Mulia, Bakrie Tower Lt. 18, Jl. Epicentrum Utama Raya No. 2, Kuningan, Setiabudi, Jakarta Selatan 12940, Indonesia</li>
</ul>
`,
        ),
        toc: true,
      },
    },
  ],
}

/** Newly drafted website terms of use. Draft: needs DF18 legal review before publication. */
export const termsPage: PageInput = {
  site: 'corporate',
  slug: 'terms',
  title: { id: 'Ketentuan Penggunaan', en: 'Terms of Use' },
  seo: {
    description: {
      id: 'Ketentuan penggunaan situs web PT Duta Firza Mulia (DF18), termasuk df18.co.id dan csirt.df18.co.id.',
      en: 'Terms of use for the websites of PT Duta Firza Mulia (DF18), including df18.co.id and csirt.df18.co.id.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'Legal', en: 'Legal' },
        title: { id: 'Ketentuan Penggunaan', en: 'Terms of Use' },
        description: {
          id: 'Ketentuan yang berlaku atas akses dan penggunaan df18.co.id dan csirt.df18.co.id.',
          en: 'The terms that apply to your access to and use of df18.co.id and csirt.df18.co.id.',
        },
        draft: true,
      },
    },
    {
      id: 'terms',
      type: 'richText',
      data: {
        content: html(
          `
<p><strong>Terakhir diperbarui: 15 Oktober 2026</strong></p>
<p>Ketentuan Penggunaan ini (“Ketentuan”) mengatur akses dan penggunaan Anda atas situs web yang dikelola oleh PT Duta Firza Mulia (“DF18” atau “kami”), termasuk <a href="https://df18.co.id">https://df18.co.id</a> dan <a href="https://csirt.df18.co.id">https://csirt.df18.co.id</a> (bersama-sama disebut “Situs Web”).</p>

<h2>1. Penerimaan Ketentuan</h2>
<p>Dengan mengakses atau menggunakan Situs Web, Anda setuju untuk terikat pada Ketentuan ini dan <a href="/privacy-policy">Kebijakan Privasi</a> kami. Jika Anda tidak setuju, mohon untuk tidak menggunakan Situs Web.</p>

<h2>2. Penggunaan Situs Web</h2>
<p>Anda hanya boleh menggunakan Situs Web untuk tujuan yang sah dan sesuai dengan Ketentuan ini. Anda setuju untuk tidak:</p>
<ul>
<li>menggunakan Situs Web dengan cara yang melanggar peraturan perundang-undangan Republik Indonesia atau hukum lain yang berlaku;</li>
<li>mencoba memperoleh akses tanpa izin ke Situs Web, server, akun, atau sistem terkait, atau mengganggu operasionalnya, termasuk melalui serangan denial of service, pengambilan data otomatis (scraping) yang membebani sistem secara berlebihan, atau penyebaran malware;</li>
<li>mengirimkan informasi yang palsu, menyesatkan, atau melanggar hukum melalui formulir, laporan insiden, atau tiket dukungan kami;</li>
<li>menyamar sebagai orang atau organisasi lain, atau memberikan keterangan yang keliru tentang afiliasi Anda dengan orang atau organisasi mana pun.</li>
</ul>
<p>Jika Anda membuat akun, Anda bertanggung jawab menjaga kerahasiaan kredensial login Anda dan atas seluruh aktivitas yang terjadi pada akun Anda. Segera beri tahu kami jika Anda menduga adanya penggunaan akun Anda tanpa izin.</p>

<h2>3. Hak Kekayaan Intelektual</h2>
<p>Kecuali dinyatakan lain, seluruh konten pada Situs Web — termasuk teks, grafis, logo, nama dan merek DF18, serta perangkat lunak — dimiliki oleh atau dilisensikan kepada PT Duta Firza Mulia dan dilindungi oleh peraturan perundang-undangan di bidang kekayaan intelektual. Nama dan logo pihak ketiga, termasuk milik mitra teknologi dan lembaga sertifikasi, merupakan milik dari masing-masing pemiliknya. Anda boleh melihat dan mencetak konten untuk keperluan pribadi dan nonkomersial. Setiap bentuk reproduksi, modifikasi, distribusi, atau penggunaan lainnya memerlukan izin tertulis terlebih dahulu dari kami.</p>

<h2>4. Keakuratan Informasi dan Penafian Jaminan</h2>
<p>Kami berupaya menjaga agar informasi di Situs Web akurat dan mutakhir, namun informasi tersebut disediakan hanya sebagai informasi umum dan bukan merupakan nasihat profesional. Konten threat intelligence dan advisori dapat dihimpun dari sumber pihak ketiga dan dapat berubah dengan cepat. Situs Web dan kontennya disediakan “sebagaimana adanya” dan “sebagaimana tersedia”, tanpa jaminan apa pun, baik tersurat maupun tersirat, termasuk jaminan atas keakuratan, kelengkapan, kesesuaian untuk tujuan tertentu, atau ketersediaan tanpa gangguan. Layanan DF18 kepada klien diatur dalam perjanjian tertulis tersendiri.</p>

<h2>5. Tautan Pihak Ketiga</h2>
<p>Situs Web dapat memuat tautan ke situs web dan layanan pihak ketiga, termasuk advisori vendor dan layanan pengujian keamanan independen. Kami tidak mengendalikan dan tidak bertanggung jawab atas konten, ketersediaan, maupun praktik privasi pihak ketiga tersebut. Akses ke tautan tersebut menjadi risiko Anda sendiri dan tunduk pada ketentuan pihak ketiga yang bersangkutan.</p>

<h2>6. Batasan Tanggung Jawab</h2>
<p>Sejauh diizinkan oleh hukum yang berlaku, DF18 beserta direksi, karyawan, dan mitranya tidak bertanggung jawab atas kerugian atau kerusakan tidak langsung, insidental, khusus, atau konsekuensial yang timbul dari atau sehubungan dengan penggunaan atau ketidakmampuan Anda menggunakan Situs Web, maupun ketergantungan Anda pada kontennya. Tidak ada ketentuan dalam Ketentuan ini yang mengecualikan atau membatasi tanggung jawab yang tidak dapat dikecualikan atau dibatasi menurut hukum Republik Indonesia.</p>

<h2>7. Pelaporan Keamanan</h2>
<p>Jika Anda menemukan kerentanan keamanan pada Situs Web atau sistem DF18 lainnya, atau ingin melaporkan insiden siber, silakan hubungi DF18-CSIRT melalui <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a>, dan jangan melakukan pengujian lebih lanjut atau mengungkapkannya kepada publik. Informasi sensitif sebaiknya dienkripsi dengan kunci publik PGP DF18-CSIRT. Panduan selengkapnya tersedia di <a href="/trust">Trust Center</a> dan halaman <a href="/csirt/report-incident">Lapor Insiden Siber</a>.</p>

<h2>8. Hukum yang Berlaku</h2>
<p>Ketentuan ini diatur oleh dan ditafsirkan sesuai dengan hukum Republik Indonesia.</p>

<h2>9. Perubahan Ketentuan</h2>
<p>Kami dapat memperbarui Ketentuan ini dari waktu ke waktu. Versi terbaru akan selalu dipublikasikan di halaman ini beserta tanggal “Terakhir diperbarui” yang baru. Dengan tetap menggunakan Situs Web setelah perubahan dipublikasikan, Anda dianggap menyetujui Ketentuan yang telah diperbarui.</p>

<h2>10. Kontak</h2>
<p>Pertanyaan mengenai Ketentuan ini dapat dikirimkan ke <a href="mailto:info@df18.co.id">info@df18.co.id</a> atau ke alamat PT Duta Firza Mulia, Bakrie Tower Lt. 18, Jl. Epicentrum Utama Raya No. 2, Kuningan, Setiabudi, Jakarta Selatan 12940.</p>
`,
          `
<p><strong>Last updated: 15 October 2026</strong></p>
<p>These Terms of Use (“Terms”) govern your access to and use of the websites operated by PT Duta Firza Mulia (“DF18”, “we”, “us”), including <a href="https://df18.co.id">https://df18.co.id</a> and <a href="https://csirt.df18.co.id">https://csirt.df18.co.id</a> (together, the “Website”).</p>

<h2>1. Acceptance of Terms</h2>
<p>By accessing or using the Website, you agree to be bound by these Terms and our <a href="/privacy-policy">Privacy Policy</a>. If you do not agree, please do not use the Website.</p>

<h2>2. Use of the Website</h2>
<p>You may use the Website only for lawful purposes and in accordance with these Terms. You agree not to:</p>
<ul>
<li>use the Website in any way that violates the laws and regulations of the Republic of Indonesia or any other applicable law;</li>
<li>attempt to gain unauthorized access to the Website, its servers, accounts, or related systems, or interfere with their operation, including through denial-of-service attacks, automated scraping that places an excessive load on our systems, or the introduction of malware;</li>
<li>submit false, misleading, or unlawful information through our forms, incident reports, or support tickets;</li>
<li>impersonate any person or organization, or misrepresent your affiliation with any person or organization.</li>
</ul>
<p>If you create an account, you are responsible for keeping your login credentials confidential and for all activity under your account. Please notify us promptly if you suspect unauthorized use of your account.</p>

<h2>3. Intellectual Property</h2>
<p>Unless otherwise stated, all content on the Website — including text, graphics, logos, the DF18 name and marks, and software — is owned by or licensed to PT Duta Firza Mulia and is protected by intellectual property laws. Third-party names and logos, including those of our technology partners and certification bodies, belong to their respective owners. You may view and print content for personal, non-commercial use. Any other reproduction, modification, distribution, or use requires our prior written permission.</p>

<h2>4. Accuracy of Information; No Warranty</h2>
<p>We strive to keep the information on the Website accurate and up to date, but it is provided for general information purposes only and does not constitute professional advice. Threat-intelligence and advisory content may be aggregated from third-party sources and can change quickly. The Website and its content are provided “as is” and “as available”, without warranties of any kind, whether express or implied, including warranties of accuracy, completeness, fitness for a particular purpose, or uninterrupted availability. DF18’s services to its clients are governed by separate written agreements.</p>

<h2>5. Third-Party Links</h2>
<p>The Website may contain links to third-party websites and services, including vendor advisories and independent security testing services. We do not control and are not responsible for their content, availability, or privacy practices. You access them at your own risk and subject to their own terms.</p>

<h2>6. Limitation of Liability</h2>
<p>To the fullest extent permitted by applicable law, DF18 and its directors, employees, and partners shall not be liable for any indirect, incidental, special, or consequential loss or damage arising out of or in connection with your use of, or inability to use, the Website, or your reliance on its content. Nothing in these Terms excludes or limits any liability that cannot be excluded or limited under the laws of the Republic of Indonesia.</p>

<h2>7. Security Reports</h2>
<p>If you discover a security vulnerability in the Website or any other DF18 system, or want to report a cyber incident, please contact DF18-CSIRT at <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a> rather than testing further or disclosing it publicly. Sensitive information should be encrypted with the DF18-CSIRT PGP public key. See our <a href="/trust">Trust Center</a> and the <a href="/csirt/report-incident">Report a Cyber Incident</a> page for details.</p>

<h2>8. Governing Law</h2>
<p>These Terms are governed by and construed in accordance with the laws of the Republic of Indonesia.</p>

<h2>9. Changes to These Terms</h2>
<p>We may update these Terms from time to time. The latest version will always be published on this page with a revised “Last updated” date. By continuing to use the Website after changes are published, you accept the updated Terms.</p>

<h2>10. Contact</h2>
<p>Questions about these Terms can be sent to <a href="mailto:info@df18.co.id">info@df18.co.id</a> or by post to PT Duta Firza Mulia, Bakrie Tower Lt. 18, Jl. Epicentrum Utama Raya No. 2, Kuningan, Setiabudi, Jakarta Selatan 12940, Indonesia.</p>
`,
        ),
        toc: true,
      },
    },
  ],
}
