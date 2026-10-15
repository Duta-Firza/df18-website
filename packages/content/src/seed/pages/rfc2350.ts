import type { PageInput } from '../../blocks'
import { html } from '../html'

/**
 * RFC 2350 DF18-CSIRT, version 1.1. The Indonesian text is the original v1.0 document migrated
 * verbatim with only the corrections listed in docs/rfc2350-v1.1-changelog.md. The English text is a
 * translation; the Indonesian version prevails.
 */
export const rfc2350Page: PageInput = {
  site: 'csirt',
  slug: 'rfc2350',
  title: { id: 'RFC 2350 DF18-CSIRT', en: 'RFC 2350 DF18-CSIRT' },
  seo: {
    description: {
      id: 'Deskripsi DF18-CSIRT berdasarkan RFC 2350: informasi dokumen, kontak, konstituen, kebijakan, layanan, dan cara pelaporan insiden.',
      en: 'DF18-CSIRT description based on RFC 2350: document information, contact details, constituency, policies, services, and incident reporting.',
    },
  },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
        title: { id: 'RFC 2350 DF18-CSIRT', en: 'RFC 2350 DF18-CSIRT' },
        description: {
          id: 'Informasi dasar mengenai DF18-CSIRT: tanggung jawab, layanan yang diberikan, dan cara menghubungi tim.',
          en: 'Basic information about DF18-CSIRT: its responsibilities, the services it provides, and how to contact the team.',
        },
        actions: [
          {
            label: { id: 'Laporkan insiden', en: 'Report an incident' },
            href: '/csirt/report-incident',
            variant: 'danger',
          },
          {
            label: { id: 'Unduh kunci PGP', en: 'Download PGP key' },
            href: '/pgp-key.asc',
            variant: 'secondary',
          },
        ],
        draft: true,
      },
    },
    {
      id: 'meta',
      type: 'documentMeta',
      data: {
        items: [
          { label: { id: 'Versi', en: 'Version' }, value: { id: '1.1', en: '1.1' } },
          {
            label: { id: 'Tanggal publikasi', en: 'Publication date' },
            value: { id: '15 Oktober 2026', en: '15 October 2026' },
          },
          {
            label: { id: 'Menggantikan', en: 'Supersedes' },
            value: { id: 'Versi 1.0 (17 April 2025)', en: 'Version 1.0 (17 April 2025)' },
          },
          {
            label: { id: 'Lokasi', en: 'Location' },
            value: {
              id: 'https://csirt.df18.co.id/rfc2350',
              en: 'https://csirt.df18.co.id/en/rfc2350',
            },
          },
        ],
      },
    },
    {
      id: 'document',
      type: 'richText',
      data: {
        content: html(
          `
<h2>1. Informasi Mengenai Dokumen</h2>
<p>Dokumen ini berisi deskripsi DF18-CSIRT berdasarkan RFC 2350, yaitu informasi dasar mengenai DF18-CSIRT, menjelaskan tanggung jawab, layanan yang diberikan, dan cara untuk menghubungi DF18-CSIRT.</p>

<h3>1.1. Tanggal Update Terakhir</h3>
<p>Dokumen merupakan dokumen versi 1.1 yang diterbitkan pada tanggal 15 Oktober 2026, menggantikan dokumen versi 1.0 yang diterbitkan pada tanggal 17 April 2025.</p>

<h3>1.2. Daftar Distribusi untuk Pemberitahuan</h3>
<p>Tidak ada daftar distribusi untuk pemberitahuan pembaharuan dokumen.</p>

<h3>1.3. Lokasi dimana Dokumen ini bisa didapat</h3>
<p>Dokumen ini tersedia pada:</p>
<ul>
<li><a href="https://csirt.df18.co.id/rfc2350">https://csirt.df18.co.id/rfc2350</a> (versi Bahasa Indonesia)</li>
<li><a href="https://csirt.df18.co.id/en/rfc2350">https://csirt.df18.co.id/en/rfc2350</a> (versi Bahasa Inggris)</li>
</ul>

<h3>1.4. Keaslian Dokumen</h3>
<p>Kedua dokumen telah ditandatangani dengan PGP Key milik DF18-CSIRT. Untuk lebih jelas dapat dilihat pada Subbab 2.7.</p>

<h3>1.5. Identifikasi Dokumen</h3>
<p>Dokumen memiliki atribut, yaitu:</p>
<ul>
<li>Judul: RFC 2350 DF18-CSIRT;</li>
<li>Versi: 1.1;</li>
<li>Tanggal Publikasi: 15 Oktober 2026;</li>
<li>Kedaluwarsa: Dokumen ini valid hingga dokumen terbaru dipublikasikan.</li>
</ul>

<h2>2. Informasi Data/Kontak</h2>

<h3>2.1. Nama Tim</h3>
<p>PT Duta Firza Mulia – Computer Security Incident Response Team<br>Disingkat: DF18-CSIRT.</p>

<h3>2.2. Alamat</h3>
<p>Bakrie Tower Lt. 18, Jl. Epicentrum Utama Raya No. 2, Kuningan Epicentrum, Karet Kuningan, Setiabudi, Jakarta Selatan 12940</p>

<h3>2.3. Zona Waktu</h3>
<p>Indonesia (GMT+7)</p>

<h3>2.4. Nomor Telepon</h3>
<p>+62 21 3973 1540</p>

<h3>2.5. Nomor Fax</h3>
<p>+62 21 3973 1540</p>

<h3>2.6. Alamat Surat Elektronik (E-mail)</h3>
<p><a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a></p>

<h3>2.7. Kunci Publik (Public Key) dan Informasi/Data Enkripsi lain</h3>
<ul>
<li>ID Kunci: 0xE5ED86CF1777B075</li>
<li>Fingerprint: DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075</li>
</ul>
<p>Blok kunci publik PGP selengkapnya ditampilkan pada bagian akhir halaman ini.</p>
<p>File PGP key ini tersedia pada: <a href="https://csirt.df18.co.id/pgp-key.asc">https://csirt.df18.co.id/pgp-key.asc</a></p>

<h3>2.8. Anggota Tim</h3>
<p>Ketua DF18-CSIRT dijabat oleh SOC Manager dan yang termasuk dalam anggota tim csirt adalah seluruh pegawai/karyawan dari bisnis unit cyber security SOC DF18.</p>

<h3>2.9. Informasi/Data lain</h3>
<p>N/A.</p>

<h3>2.10. Catatan-catatan pada Kontak DF18-CSIRT</h3>
<p>Metode yang disarankan untuk menghubungi DF18-CSIRT adalah melalui e-mail pada alamat <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a> atau melalui nomor telepon yang tercantum pada Informasi Data/Kontak. Pada hari Senin-Jumat pada pukul 08.00-17.00 WIB dan jika terdapat hal-hal yang mendesak di luar jam tersebut dapat dilakukan penanganan.</p>

<h2>3. Mengenai DF18-CSIRT</h2>

<h3>3.1. Visi</h3>
<p>“Menjadi tim tanggap insiden siber yang unggul dan terpercaya dalam melindungi infrastruktur sektor industri, guna menjamin keberlangsungan operasional dan keamanan nasional.”</p>

<h3>3.2. Misi</h3>
<ol>
<li>Melindungi infrastruktur kritis sektor industri melalui deteksi dini, respons cepat, dan mitigasi insiden siber yang mengancam keselamatan operasional, lingkungan, dan ketahanan energi nasional.</li>
<li>Melakukan investigasi forensik digital secara menyeluruh dan akurat terhadap insiden yang terjadi, guna mendukung proses pengambilan keputusan strategis dan tindakan hukum yang relevan.</li>
<li>Meningkatkan kesiapsiagaan personel operasional dan teknis terhadap ancaman siber, melalui pelatihan, awareness, dan drill simulasi yang terintegrasi dengan skenario serangan nyata terhadap sistem energi dan migas.</li>
<li>Menjaga kepatuhan terhadap regulasi nasional dan standar internasional, seperti NIST SP 800-82, PDP, ISO/IEC 27001.</li>
<li>Berkolaborasi aktif dengan CSIRT nasional, pemangku kepentingan industri, regulator, dan komunitas keamanan, untuk meningkatkan ketahanan dan resiliensi ekosistem energi terhadap ancaman siber global.</li>
</ol>

<h3>3.3. Konstituen</h3>
<p>Konstituen DF18-CSIRT meliputi seluruh pengguna yang menggunakan layanan keamanan dan sistem informasi, meliputi karyawan dan perusahaan, yaitu PT. Duta Firza Mulia.</p>

<h3>3.4. Sponsorship dan/atau Afiliasi</h3>
<p>Pendanaan DF18-CSIRT bersumber dari anggaran internal.</p>

<h3>3.5. Otoritas</h3>
<p>Berdasarkan Kebijakan Pengelolaan Sistem dan Teknologi Informasi dan Kebijakan Pengelolaan Keamanan Informasi, DF18-CSIRT memiliki kewenangan untuk melakukan penanggulangan insiden, mitigasi insiden, investigasi, dan analisis dampak insiden, serta pemulihan pasca insiden keamanan siber pada PT DUTA FIRZA MULIA.</p>

<h2>4. Kebijakan-Kebijakan</h2>

<h3>4.1. Jenis-jenis Insiden dan Tingkat/Level Dukungan</h3>
<p>DF18-CSIRT memiliki otoritas untuk menangani insiden yaitu:</p>
<ol>
<li>Web Defacement;</li>
<li>DDoS;</li>
<li>Malware;</li>
<li>Phishing;</li>
</ol>
<p>Dukungan yang diberikan oleh DF18-CSIRT kepada konstituen dapat bervariasi bergantung dari jenis dan dampak insiden.</p>

<h3>4.2. Kerja sama, Interaksi dan Pengungkapan Informasi/ data</h3>
<p>DF18-CSIRT akan melakukan kerjasama dan berbagi informasi dengan CSIRT atau organisasi lainnya dalam lingkup keamanan siber. Seluruh informasi yang diterima oleh DF18-CSIRT akan dirahasiakan.</p>

<h3>4.3. Komunikasi dan Autentikasi</h3>
<p>Untuk komunikasi biasa DF18-CSIRT dapat menggunakan alamat e-mail tanpa enkripsi data (e-mail konvensional) dan telepon. Namun, untuk komunikasi yang memuat informasi sensitif/terbatas/rahasia dapat menggunakan enkripsi PGP pada e-mail.</p>

<h2>5. Layanan</h2>

<h3>5.1. Layanan Utama</h3>
<p>Layanan utama dari DF18-CSIRT yaitu:</p>

<h4>5.1.1. Pemberian Peringatan Terkait Keamanan Siber</h4>
<p>Layanan ini dilaksanakan oleh DF18-CSIRT berupa pemberian peringatan adanya insiden siber kepada pemilik sistem elektronik dan informasi statistik terkait layanan ini diberikan oleh konstituen.</p>

<h4>5.1.2. Penanganan Insiden Siber</h4>
<p>Layanan ini diberikan berupa kegiatan menerima, menanggapi, dan menganalisis Insiden Siber.</p>

<h3>5.2. Layanan Tambahan</h3>
<p>Layanan tambahan dari DF18-CSIRT yaitu:</p>

<h4>5.2.1. Penanganan Kerawanan Sistem Elektronik</h4>
<p>Layanan ini berupa koordinasi, analisis dan rekomendasi teknis dalam rangka penguatan aspek kendali keamanan (security control) baik dalam lingkup teknis ataupun non-teknis (Policy/Governance).</p>
<p>Secara umum penanganan ini dibagi menjadi:</p>
<ol>
<li>Pelaporan kerawanan yang bersifat sewaktu oleh pemilik/penyelenggara sistem elektronik milik konstituen.</li>
<li>Layanan penanganan kerawanan sebagai tindak lanjut dari kegiatan audit atau vulnerability assessment</li>
</ol>

<h4>5.2.2. Pemberitahuan Hasil Pengamatan Potensi Ancaman</h4>
<p>Layanan ini diberikan berupa penyampaian kepada konstituen terkait ancaman terhadap Sistem Elektronik yang dapat muncul akibat perkembangan teknologi, politik, ekonomi, dan perkembangan lainnya.</p>

<h4>5.2.3. Pendeteksian Serangan</h4>
<p>Tim DF18-CSIRT memiliki beberapa sistem untuk mendeteksi apakah sistem pada perusahaan yang bersangkutan dengan stakeholder aman atau memiliki risiko, sehingga dapat dilakukan penanggulangan sedini mungkin.</p>

<h4>5.2.4. Pembangunan Kesadaran dan Kepedulian Terhadap Keamanan Siber</h4>
<p>Tim DF18-CSIRT melakukan webinar mengenai isu sistem keamanan informasi.</p>

<h2>6. Pelaporan Insiden</h2>
<p>Laporan insiden keamanan siber dapat dikirimkan ke <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a> dengan melampirkan Formulir Aduan Insiden Siber yang sekurang-kurangnya memuat:</p>
<ul>
<li>Identitas Pelapor;</li>
<li>Tipe Laporan;</li>
<li>Waktu Terjadinya Insiden;</li>
<li>Tipe Insiden;</li>
<li>Deskripsi Insiden disertai Bukti (screenshot, domain name, URL, email dll).</li>
<li>Atau sesuai dengan ketentuan lain yang berlaku</li>
</ul>

<h2>7. Disclaimer</h2>
<p>Tim DF18-CSIRT memiliki beberapa tools untuk menghindari malware antara lain:</p>
<ul>
<li>Menentukan asesmen tingkat keamanan informasi pada proses bisnis yang sedang atau yang akan berlangsung;</li>
<li>Melakukan asesmen tingkat keamanan sistem informasi yang dibuat secara sendiri (in-house), atau disewa/dibeli ke pihak ketiga;</li>
<li>Melakukan pengawasan serta intervensi aktif terhadap operasional sistem informasi dalam rangka pemenuhan ketahanan dan keandalan siber yang menunjang tujuan bisnis;</li>
<li>Merencanakan, membuat dan mengoperasikan rancang bangun mekanisme pertahanan berlapis siber (cyber defense-in-depth);</li>
<li>Melaksanakan program kesadaran keamanan siber bersama stakeholder terkait</li>
<li>Memiliki otoritas penuh untuk melaksanakan koordinasi dan intervensi internal dan eksternal, akses terhadap data dan sistem dalam hal penanganan insiden siber Anti – Malware</li>
</ul>
`,
          `
<p><em>This English version is a translation; the Indonesian version prevails.</em></p>

<h2>1. Document Information</h2>
<p>This document contains a description of DF18-CSIRT based on RFC 2350, namely basic information about DF18-CSIRT, explaining its responsibilities, the services it provides, and how to contact DF18-CSIRT.</p>

<h3>1.1. Date of Last Update</h3>
<p>This document is version 1.1, published on 15 October 2026, replacing version 1.0, published on 17 April 2025.</p>

<h3>1.2. Distribution List for Notifications</h3>
<p>There is no distribution list for notifications of document updates.</p>

<h3>1.3. Locations where this Document May Be Found</h3>
<p>This document is available at:</p>
<ul>
<li><a href="https://csirt.df18.co.id/rfc2350">https://csirt.df18.co.id/rfc2350</a> (Bahasa Indonesia version)</li>
<li><a href="https://csirt.df18.co.id/en/rfc2350">https://csirt.df18.co.id/en/rfc2350</a> (English version)</li>
</ul>

<h3>1.4. Authenticity of the Document</h3>
<p>Both documents have been signed with the DF18-CSIRT PGP key. For details, see Subsection 2.7.</p>

<h3>1.5. Document Identification</h3>
<p>The document has the following attributes:</p>
<ul>
<li>Title: RFC 2350 DF18-CSIRT;</li>
<li>Version: 1.1;</li>
<li>Publication Date: 15 October 2026;</li>
<li>Expiration: This document is valid until a newer document is published.</li>
</ul>

<h2>2. Contact Information</h2>

<h3>2.1. Name of the Team</h3>
<p>PT Duta Firza Mulia – Computer Security Incident Response Team<br>Abbreviated: DF18-CSIRT.</p>

<h3>2.2. Address</h3>
<p>Bakrie Tower Lt. 18, Jl. Epicentrum Utama Raya No. 2, Kuningan Epicentrum, Karet Kuningan, Setiabudi, Jakarta Selatan 12940, Indonesia</p>

<h3>2.3. Time Zone</h3>
<p>Indonesia (GMT+7)</p>

<h3>2.4. Telephone Number</h3>
<p>+62 21 3973 1540</p>

<h3>2.5. Facsimile Number</h3>
<p>+62 21 3973 1540</p>

<h3>2.6. Electronic Mail Address</h3>
<p><a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a></p>

<h3>2.7. Public Keys and Other Encryption Information</h3>
<ul>
<li>Key ID: 0xE5ED86CF1777B075</li>
<li>Fingerprint: DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075</li>
</ul>
<p>The full PGP public key block is shown at the end of this page.</p>
<p>This PGP key file is available at: <a href="https://csirt.df18.co.id/pgp-key.asc">https://csirt.df18.co.id/pgp-key.asc</a></p>

<h3>2.8. Team Members</h3>
<p>DF18-CSIRT is headed by the SOC Manager, and the CSIRT team members comprise all employees of DF18’s cyber security SOC business unit.</p>

<h3>2.9. Other Information</h3>
<p>N/A.</p>

<h3>2.10. Points of Customer Contact</h3>
<p>The recommended method for contacting DF18-CSIRT is by email at <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a> or by the telephone number listed under Contact Information, Monday–Friday from 08.00 to 17.00 WIB. Urgent matters outside these hours can still be handled.</p>

<h2>3. About DF18-CSIRT</h2>

<h3>3.1. Vision</h3>
<p>“To be an outstanding and trusted cyber incident response team in protecting industrial-sector infrastructure, ensuring operational continuity and national security.”</p>

<h3>3.2. Mission</h3>
<ol>
<li>To protect the critical infrastructure of the industrial sector through early detection, rapid response, and mitigation of cyber incidents that threaten operational safety, the environment, and national energy resilience.</li>
<li>To conduct thorough and accurate digital forensic investigations of incidents, in support of strategic decision-making and relevant legal action.</li>
<li>To improve the preparedness of operational and technical personnel against cyber threats through training, awareness, and simulation drills integrated with real-world attack scenarios against energy and oil and gas systems.</li>
<li>To maintain compliance with national regulations and international standards, such as NIST SP 800-82, PDP, and ISO/IEC 27001.</li>
<li>To collaborate actively with national CSIRTs, industry stakeholders, regulators, and the security community to strengthen the resilience of the energy ecosystem against global cyber threats.</li>
</ol>

<h3>3.3. Constituency</h3>
<p>The DF18-CSIRT constituency comprises all users of the security services and information systems, including employees and the company, namely PT Duta Firza Mulia.</p>

<h3>3.4. Sponsorship and/or Affiliation</h3>
<p>DF18-CSIRT is funded from the internal budget.</p>

<h3>3.5. Authority</h3>
<p>Based on the Information Systems and Technology Management Policy and the Information Security Management Policy, DF18-CSIRT has the authority to carry out incident response, incident mitigation, investigation, incident impact analysis, and post-incident recovery for cyber security incidents at PT DUTA FIRZA MULIA.</p>

<h2>4. Policies</h2>

<h3>4.1. Types of Incidents and Level of Support</h3>
<p>DF18-CSIRT has the authority to handle the following incidents:</p>
<ol>
<li>Web Defacement;</li>
<li>DDoS;</li>
<li>Malware;</li>
<li>Phishing;</li>
</ol>
<p>The support DF18-CSIRT provides to its constituency may vary depending on the type and impact of the incident.</p>

<h3>4.2. Co-operation, Interaction and Disclosure of Information/Data</h3>
<p>DF18-CSIRT will cooperate and share information with other CSIRTs or organizations within the scope of cyber security. All information received by DF18-CSIRT will be kept confidential.</p>

<h3>4.3. Communication and Authentication</h3>
<p>For routine communication, DF18-CSIRT may use email without data encryption (conventional email) and telephone. However, communication containing sensitive/restricted/confidential information may use PGP encryption on email.</p>

<h2>5. Services</h2>

<h3>5.1. Main Services</h3>
<p>The main services of DF18-CSIRT are:</p>

<h4>5.1.1. Cyber Security Alerts</h4>
<p>This service is carried out by DF18-CSIRT in the form of alerts about cyber incidents to electronic-system owners, and statistical information related to this service is provided by the constituency.</p>

<h4>5.1.2. Cyber Incident Handling</h4>
<p>This service consists of receiving, responding to, and analyzing cyber incidents.</p>

<h3>5.2. Additional Services</h3>
<p>The additional services of DF18-CSIRT are:</p>

<h4>5.2.1. Electronic System Vulnerability Handling</h4>
<p>This service consists of coordination, analysis, and technical recommendations to strengthen security controls, in both technical and non-technical (policy/governance) scope.</p>
<p>In general, this handling is divided into:</p>
<ol>
<li>Ad hoc vulnerability reports by owners/operators of the constituency’s electronic systems.</li>
<li>Vulnerability handling as a follow-up to audit or vulnerability assessment activities</li>
</ol>

<h4>5.2.2. Notification of Potential Threat Observations</h4>
<p>This service consists of informing the constituency about threats to Electronic Systems that may arise from technological, political, economic, and other developments.</p>

<h4>5.2.3. Attack Detection</h4>
<p>The DF18-CSIRT team has several systems to detect whether the systems of the company concerned and its stakeholders are secure or at risk, so that countermeasures can be taken as early as possible.</p>

<h4>5.2.4. Building Cyber Security Awareness and Concern</h4>
<p>The DF18-CSIRT team holds webinars on information security issues.</p>

<h2>6. Incident Reporting</h2>
<p>Cyber security incident reports can be sent to <a href="mailto:sirt@csirt.df18.co.id">sirt@csirt.df18.co.id</a> with a completed Cyber Incident Complaint Form attached, containing at least:</p>
<ul>
<li>Reporter identity;</li>
<li>Report type;</li>
<li>Time of the incident;</li>
<li>Incident type;</li>
<li>Incident description with evidence (screenshot, domain name, URL, email, etc.).</li>
<li>Or in accordance with other applicable provisions</li>
</ul>

<h2>7. Disclaimer</h2>
<p>The DF18-CSIRT team has several tools to prevent malware, including:</p>
<ul>
<li>Determining the information security assessment level of ongoing or planned business processes;</li>
<li>Assessing the security level of information systems developed in-house, or leased/purchased from third parties;</li>
<li>Supervising and actively intervening in information system operations to achieve the cyber resilience and reliability that support business objectives;</li>
<li>Planning, building, and operating a layered cyber defense architecture (cyber defense-in-depth);</li>
<li>Carrying out cyber security awareness programs with relevant stakeholders</li>
<li>Having full authority to carry out internal and external coordination and intervention, and to access data and systems, in handling cyber incidents Anti – Malware</li>
</ul>
`,
        ),
        toc: true,
      },
    },
    {
      id: 'pgp',
      type: 'pgpKey',
      data: {
        eyebrow: { id: 'Subbab 2.7', en: 'Subsection 2.7' },
        title: { id: 'Kunci publik PGP DF18-CSIRT', en: 'DF18-CSIRT PGP public key' },
        description: {
          id: 'Gunakan kunci ini untuk mengenkripsi informasi sensitif, terbatas, atau rahasia yang dikirim ke sirt@csirt.df18.co.id. Selalu cocokkan fingerprint sebelum menggunakannya.',
          en: 'Use this key to encrypt sensitive, restricted, or confidential information sent to sirt@csirt.df18.co.id. Always verify the fingerprint before using it.',
        },
      },
    },
  ],
}
