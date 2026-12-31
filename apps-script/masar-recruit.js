/* ===== مسار — التوظيف: الوظائف والمرشحين والتقديم والسيرة الذاتية =====
   ملف من مجموعة ملفات الباك-إند. كل الملفات بتتحط في نفس مشروع
   Apps Script وبتشارك نفس النطاق العام، فترتيب اللصق مش مهم. */

function publicJob_(j) {
  return { id:j.id, title:j.title, department:j.department, location:j.location, type:j.type,
    headcount:j.headcount, salaryMin:j.salaryMin, salaryMax:j.salaryMax, salaryNote:j.salaryNote,
    status:j.status, description:j.description, requirements:j.requirements, customQuestion:j.customQuestion };
}

/* ---------- العمليات ---------- */

function apply_(candidate, cvFile) {
  // Honeypot: حقل مخفي لا يملؤه البشر؛ إن امتلأ نتظاهر بالنجاح ونرمي الطلب.
  if (candidate.website) return { ok: true, id: uid_() };
  checkApplyRate_();
  validateApplication_(candidate);
  var jobs = readAll_('Jobs');
  var job = null;
  for (var i = 0; i < jobs.length; i++) if (jobs[i].id === candidate.jobId) job = jobs[i];
  if (!job || job.status !== 'open' || (job.approvalStatus && job.approvalStatus !== 'approved')) throw new Error('هذه الوظيفة غير متاحة للتقديم حاليًا');

  var key = phoneKey_(candidate.phone);
  var existing = readAll_('Candidates');
  for (var k = 0; k < existing.length; k++) {
    if (existing[k].jobId === candidate.jobId && phoneKey_(existing[k].phone) === key) {
      throw new Error('لقد تقدمت بالفعل لهذه الوظيفة بنفس رقم الموبايل. سنتواصل معك قريبًا.');
    }
  }

  var cvUrl = candidate.cvUrl || '';
  if (cvUrl && !/^https?:\/\//i.test(cvUrl)) throw new Error('رابط CV يجب أن يبدأ بـ http:// أو https://');
  var cvFileName = '';
  if (cvFile && cvFile.base64) {
    var saved = saveCv_(cvFile, candidate.name);
    cvUrl = saved.url;
    cvFileName = saved.name;
  }

  var now = new Date().toISOString();
  var row = {
    id: uid_(), jobId: candidate.jobId, jobTitle: job.title,
    name: candidate.name, phone: candidate.phone, email: candidate.email || '',
    city: candidate.city || '', experienceYears: candidate.experienceYears || '',
    expectedSalary: candidate.expectedSalary || '', currentSalary: candidate.currentSalary || '',
    source: candidate.source || '', education: candidate.education || '',
    graduationYear: candidate.graduationYear || '', militaryStatus: candidate.militaryStatus || '',
    age: candidate.age || '', noticePeriod: candidate.noticePeriod || '',
    availableStart: candidate.availableStart || '', customAnswer: candidate.customAnswer || '',
    cvUrl: cvUrl, cvFileName: cvFileName,
    stage: 'new', contactAttempts: 0, interviewAt: '', interviewer: '',
    scoreTechnical: '', scoreCommunication: '', scoreExperience: '', scoreCulture: '',
    evaluationNotes: '', offerSalary: '', offerSentAt: '', offerStatus: '',
    reason: '', notes: '', createdAt: now, updatedAt: now,
    skills: candidate.skills || '', tags: '', screeningScore: '', screeningNotes: '',
    talentPool: '', scoreProblemSolving: '', scoreMotivation: '', recommendation: '',
    offerApprovalStatus: '', offerApprovedBy: '', onboardingStatus: '',
    onboardingChecklist: '', stageChangedAt: now
  };
  appendRow_('Candidates', row);
  addLog_(row, 'application', 'تم استلام طلب التقديم' + (cvFileName ? ' مع ملف CV: ' + cvFileName : ''));
  return { ok: true, id: row.id };
}

function saveJob_(job) {
  if (job.id) {
    var existingJob = findRow_('Jobs', job.id);
    if (existingJob) job = merge_(existingJob, job);
  }
  if (!job.title) throw new Error('المسمى الوظيفي إلزامي');
  if (!job.priority) job.priority = 'normal';
  if (!job.approvalStatus) job.approvalStatus = 'approved';
  if (['urgent','high','normal','low'].indexOf(job.priority) < 0) throw new Error('أولوية غير صحيحة');
  if (['approved','pending','rejected'].indexOf(job.approvalStatus) < 0) throw new Error('حالة اعتماد غير صحيحة');
  if (['open','paused','closed'].indexOf(job.status || 'open') < 0) throw new Error('حالة وظيفة غير صحيحة');
  checkRange_(job.headcount, 1, 100000, 'العدد المطلوب');
  checkRange_(job.salaryMin, 0, 10000000, 'الراتب الأدنى');
  checkRange_(job.salaryMax, 0, 10000000, 'الراتب الأقصى');
  if (job.salaryMin !== '' && job.salaryMax !== '' && job.salaryMin != null && job.salaryMax != null &&
      Number(job.salaryMin) > Number(job.salaryMax)) throw new Error('الراتب الأدنى أكبر من الراتب الأقصى');
  var now = new Date().toISOString();
  if (job.id) {
    var current = findRow_('Jobs', job.id);
    if (!current) throw new Error('الوظيفة غير موجودة');
    var merged = merge_(current, job); merged.updatedAt = now;
    updateRow_('Jobs', merged);
    // تحديث اسم الوظيفة لدى المرشحين المرتبطين بها
    readAll_('Candidates').forEach(function (c) {
      if (c.jobId === job.id && c.jobTitle !== job.title) { c.jobTitle = job.title; updateRow_('Candidates', c); }
    });
    return merged;
  }
  job.id = uid_(); job.createdAt = now; job.updatedAt = now;
  appendRow_('Jobs', job);
  return job;
}

function saveCandidate_(candidate, logNote, expectedUpdatedAt) {
  if (!candidate.id) throw new Error('معرّف المرشح مفقود');
  var current = findRow_('Candidates', candidate.id);
  if (!current) throw new Error('المرشح غير موجود');
  if (expectedUpdatedAt && current.updatedAt &&
      String(expectedUpdatedAt) !== String(current.updatedAt))
    throw new Error('المرشح اتعدّل من مكان تاني. حدّث الصفحة وراجع أحدث نسخة قبل الحفظ.');
  var merged = merge_(current, candidate);
  checkRange_(merged.screeningScore, 0, 100, 'درجة الفرز');
  if (Number(merged.quality90) !== 0) checkRange_(merged.quality90, 1, 5, 'جودة التعيين');
  if (!STAGE_LABELS[merged.stage]) throw new Error('مرحلة غير صحيحة');
  if (merged.recommendation && ['strong_hire','hire','hold','no_hire'].indexOf(merged.recommendation) < 0)
    throw new Error('توصية غير صحيحة');
  if (merged.offerApprovalStatus && ['pending','approved','rejected'].indexOf(merged.offerApprovalStatus) < 0)
    throw new Error('حالة اعتماد عرض غير صحيحة');
  if (merged.stage === 'offer_sent' && current.stage !== 'offer_sent' &&
      merged.offerApprovalStatus !== 'approved')
    throw new Error('اعتماد العرض مطلوب قبل إرساله');
  if (merged.stage === 'hired') {
    if (Number(merged.offerSalary) || merged.offerSentAt || merged.offerStatus) merged.offerStatus = 'accepted';
    if (!merged.onboardingStatus) merged.onboardingStatus = 'in_progress';
  }
  if (merged.stage === 'offer_sent' && !merged.offerSentAt)
    merged.offerSentAt = new Date().toISOString().slice(0, 10);
  var doneItems = String(merged.onboardingChecklist || '').split(',').filter(function (x) { return x.trim(); }).length;
  if (doneItems >= 6) merged.onboardingStatus = 'done';
  else if (merged.onboardingStatus === 'done') merged.onboardingStatus = 'in_progress';
  ['scoreTechnical','scoreCommunication','scoreExperience','scoreCulture','scoreProblemSolving','scoreMotivation']
    .forEach(function (f) { checkRange_(merged[f], 0, 5, 'درجة التقييم'); });
  if (current.stage !== merged.stage) merged.stageChangedAt = new Date().toISOString();
  else if (!merged.stageChangedAt) merged.stageChangedAt = current.stageChangedAt || current.updatedAt || '';
  var offerByStage = { offer_sent: 'sent', offer_accepted: 'accepted', offer_rejected: 'rejected' };
  if (offerByStage[merged.stage]) merged.offerStatus = offerByStage[merged.stage];
  if (merged.stage === 'no_reply' && !(Number(merged.contactAttempts) > 0)) merged.contactAttempts = 1;
  merged.updatedAt = new Date().toISOString();
  updateRow_('Candidates', merged);
  if (current.stage !== merged.stage) {
    addLog_(merged, 'stage', (STAGE_LABELS[current.stage] || current.stage) + ' ← ' + (STAGE_LABELS[merged.stage] || merged.stage));
  }
  if (logNote) addLog_(merged, 'followup', logNote);
  return merged;
}

function addLog_(candidate, type, note) {
  appendRow_('Logs', {
    id: uid_(), candidateId: candidate.id, candidateName: candidate.name,
    jobId: candidate.jobId, type: type, note: note, createdAt: new Date().toISOString()
  });
}

function saveCv_(cvFile, candidateName) {
  var byExt = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  };
  var ext = String(cvFile.name || '').split('.').pop().toLowerCase();
  var mime = byExt[ext];
  if (!mime) throw new Error('ملف CV يجب أن يكون PDF أو Word');
  if (cvFile.mimeType && cvFile.mimeType !== mime && cvFile.mimeType !== 'application/octet-stream') {
    throw new Error('نوع ملف CV لا يطابق امتداده');
  }
  cvFile.mimeType = mime;
  var bytes = Utilities.base64Decode(cvFile.base64);
  if (bytes.length > 5 * 1024 * 1024) throw new Error('حجم ملف CV أكبر من 5 ميجا');
  var folders = DriveApp.getFoldersByName('Masar CVs');
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Masar CVs');
  var safeName = String(candidateName || 'candidate').replace(/[\\/:*?"<>|]/g, '') + ' - ' + (cvFile.name || 'CV');
  var file = folder.createFile(Utilities.newBlob(bytes, cvFile.mimeType, safeName));
  // الرابط يعمل لمن يملكه فقط داخل حسابك؛ لا تجعله عامًا حفاظًا على خصوصية المرشحين.
  return { url: file.getUrl(), name: cvFile.name || safeName };
}

/* ---------- طبقة الشيت ---------- */

function validateApplication_(c) {
  if (!c.name || !c.phone || !c.jobId) throw new Error('الاسم ورقم الموبايل والوظيفة بيانات إلزامية');
  var key = phoneKey_(c.phone);
  if (key.length < 10 || key.length > 15) throw new Error('رقم الموبايل غير صحيح');
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) throw new Error('البريد الإلكتروني غير صحيح');
  checkRange_(c.age, 16, 80, 'السن');
  checkRange_(c.experienceYears, 0, 60, 'سنوات الخبرة');
  checkRange_(c.expectedSalary, 0, 10000000, 'الراتب المتوقع');
  checkRange_(c.currentSalary, 0, 10000000, 'الراتب الحالي');
  checkRange_(c.graduationYear, 1950, new Date().getFullYear() + 1, 'سنة التخرج');
}

function checkApplyRate_() {
  // حد تقريبي ضد إغراق النموذج العام: 120 تقديمًا في الساعة كحد أقصى.
  var cache = CacheService.getScriptCache();
  var bucket = 'apply_' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMddHH');
  var count = Number(cache.get(bucket) || 0) + 1;
  cache.put(bucket, String(count), 3700);
  if (count > 120) throw new Error('وصلنا عدد كبير من الطلبات حاليًا، حاول مرة أخرى بعد قليل');
}

/* طلب عرض من الموقع التعريفي — مسار عام بدون PIN، بحد بسيط ضد الإغراق */
function requestDemo_(demo) {
  if (demo.website) return { ok: true };  // honeypot
  checkApplyRate_();
  var name = String(demo.name || '').trim();
  var phone = String(demo.phone || '').trim();
  var company = String(demo.company || '').trim();
  if (!name || !phone) throw new Error('الاسم ورقم الموبايل مطلوبين');
  var key = phoneKey_(phone);
  if (key.length < 10 || key.length > 15) throw new Error('رقم الموبايل غير صحيح');
  if (demo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(demo.email))) throw new Error('البريد الإلكتروني غير صحيح');
  var dup = readAll_('DemoRequests').filter(function (d) {
    return phoneKey_(d.phone) === key && String(d.createdAt || '').slice(0, 10) === Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd');
  })[0];
  if (dup) return { ok: true, duplicate: true };
  var rec = {
    id: uid_(), name: name, company: company, phone: phone,
    email: String(demo.email || '').trim(), employees: String(demo.employees || '').trim(),
    message: String(demo.message || '').slice(0, 1000), source: 'site', status: 'new',
    createdAt: new Date().toISOString()
  };
  appendRow_('DemoRequests', rec);
  cacheClear_();
  return { ok: true, id: rec.id };
}
