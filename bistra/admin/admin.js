/* BISTRA KOREA admin — Supabase auth + TOTP MFA (aal2) + RLS-protected CMS */
(function () {
  'use strict';
  var SB_URL = 'https://eqsswegpkkyiargzggug.supabase.co';
  var SB_KEY = 'sb_publishable_5uTiEe3t4tbkbHyvWZfaig_0PIAmMJt';
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: 'bistra-admin' } });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- i18n ---------- */
  var I = {
    ko: { t_inq: '문의', t_posts: '인사이트', t_ent: '상태·제휴', t_staff: '관리자', logout: '로그아웃', login_h: '관리자 로그인', login_p: '이메일·비밀번호 로그인 후 OTP 앱(2단계 인증)이 필요합니다.', email: '이메일', password: '비밀번호', login: '로그인', signup: '계정 만들기', mfa_h: '2단계 인증', mfa_enroll_p: 'Google Authenticator 등 OTP 앱으로 QR을 스캔한 뒤 6자리 코드를 입력하세요.', mfa_verify_p: 'OTP 앱의 6자리 코드를 입력하세요.', verify: '확인', denied_h: '접근 권한 없음', denied_p: '이 계정은 관리자로 등록되어 있지 않습니다. 대표 관리자에게 권한을 요청하세요.', all_status: '전체 상태', all_kind: '전체 유형', all_lang: '전체 언어', country: '국가', search: '이름·이메일·회사·접수번호', reload: '새로고침', csv: 'CSV 내보내기', c_date: '접수', c_ref: '접수번호', c_kind: '유형', c_name: '이름·회사', c_lang: '언어', c_status: '상태', c_assignee: '담당', c_title: '제목', c_updated: '수정', empty: '문의가 없습니다.', new_post: '새 글', category: '분류', summary: '요약', cover: '대표 이미지 URL', body: '본문 (빈 줄로 문단 구분)', post_rule: '실적·수치·로고는 근거와 공개 동의가 확인된 경우에만 게시하세요.', save: '저장', delete: '삭제', new_ent: '새 항목', ent_rule: '공식 파트너·인증은 계약서·승인 근거 확인 후 published 로 바꾸세요.', staff_h: '관리자 계정', role: '권한', staff_help: '대상자가 먼저 계정을 만들어야 합니다. owner 만 변경할 수 있습니다.', remove: '권한 삭제', apply: '적용', purge_h: '보관기간 경과 문의 삭제', purge_p: '개인정보 처리방침의 보관기간이 지난 문의와 첨부 기록을 삭제합니다. (owner, 최소 30일)', days_older: '일 지난 문의', ent_help: 'facility 키: seongsu / select / japan — data 예: {"status":{"ko":"운영 중","en":"Open","ja":"営業中","zh":"运营中"}} · 소개영상: kind=partner, key=youtube, data {"ko":"유튜브 주소","ja":"유튜브 주소"}',
      saved: '저장했습니다.', err: '처리하지 못했습니다: ', confirm_del: '삭제할까요? 되돌릴 수 없습니다.', signup_ok: '가입 요청 완료. 확인 메일이 오면 인증 후 로그인하세요. (메일 인증이 꺼져 있으면 바로 로그인)', bad_code: '코드가 올바르지 않습니다.', owner_now: '첫 관리자(owner)로 등록되었습니다.', files: '첨부', fields: '추가 항목', message: '내용', contact: '연락처', memo: '메모', assignee: '담당자', history: '변경 이력', open: '열기', source: '유입', bad_json: 'data JSON 형식이 올바르지 않습니다.', purged: '건 삭제', viewer_ro: '보기 전용 권한입니다.' },
    en: { t_inq: 'Inquiries', t_posts: 'Insights', t_ent: 'Status & partners', t_staff: 'Staff', logout: 'Sign out', login_h: 'Admin sign-in', login_p: 'Email + password, then an authenticator app code (2FA) is required.', email: 'Email', password: 'Password', login: 'Sign in', signup: 'Create account', mfa_h: 'Two-step verification', mfa_enroll_p: 'Scan the QR code with an authenticator app, then enter the 6-digit code.', mfa_verify_p: 'Enter the 6-digit code from your authenticator app.', verify: 'Verify', denied_h: 'No access', denied_p: 'This account is not registered as staff. Ask the owner for access.', all_status: 'All statuses', all_kind: 'All types', all_lang: 'All languages', country: 'Country', search: 'Name, email, company, ref', reload: 'Reload', csv: 'Export CSV', c_date: 'Received', c_ref: 'Ref', c_kind: 'Type', c_name: 'Name / company', c_lang: 'Lang', c_status: 'Status', c_assignee: 'Owner', c_title: 'Title', c_updated: 'Updated', empty: 'No inquiries.', new_post: 'New post', category: 'Category', summary: 'Summary', cover: 'Cover image URL', body: 'Body (blank line = new paragraph)', post_rule: 'Publish results, figures or logos only with evidence and consent.', save: 'Save', delete: 'Delete', new_ent: 'New item', ent_rule: 'Set official partners/credentials to published only after contracts or approvals are confirmed.', staff_h: 'Staff accounts', role: 'Role', staff_help: 'The person must create an account first. Owners only.', remove: 'Remove access', apply: 'Apply', purge_h: 'Delete expired inquiries', purge_p: 'Deletes inquiries past the retention period in the privacy policy (owner, min. 30 days).', days_older: 'days or older', ent_help: 'facility keys: seongsu / select / japan — e.g. {"status":{"ko":"운영 중","en":"Open","ja":"営業中","zh":"运营中"}}',
      saved: 'Saved.', err: 'Failed: ', confirm_del: 'Delete? This cannot be undone.', signup_ok: 'Account requested. Confirm via email if asked, then sign in.', bad_code: 'Invalid code.', owner_now: 'You are now the first owner.', files: 'Attachments', fields: 'Details', message: 'Message', contact: 'Contact', memo: 'Memo', assignee: 'Assignee', history: 'History', open: 'Open', source: 'Source', bad_json: 'Invalid data JSON.', purged: ' deleted', viewer_ro: 'Read-only role.' },
    ja: { t_inq: 'お問い合わせ', t_posts: 'インサイト', t_ent: 'ステータス・提携', t_staff: '管理者', logout: 'ログアウト', login_h: '管理者ログイン', login_p: 'メール・パスワードでログイン後、認証アプリ（2段階認証）が必要です。', email: 'メール', password: 'パスワード', login: 'ログイン', signup: 'アカウント作成', mfa_h: '2段階認証', mfa_enroll_p: '認証アプリでQRを読み取り、6桁のコードを入力してください。', mfa_verify_p: '認証アプリの6桁コードを入力してください。', verify: '確認', denied_h: 'アクセス権がありません', denied_p: 'このアカウントは管理者として登録されていません。', all_status: '全ステータス', all_kind: '全種別', all_lang: '全言語', country: '国', search: '氏名・メール・会社・受付番号', reload: '再読み込み', csv: 'CSV出力', c_date: '受付', c_ref: '受付番号', c_kind: '種別', c_name: '氏名・会社', c_lang: '言語', c_status: 'ステータス', c_assignee: '担当', c_title: 'タイトル', c_updated: '更新', empty: 'お問い合わせはありません。', new_post: '新規記事', category: '分類', summary: '要約', cover: 'カバー画像URL', body: '本文（空行で段落）', post_rule: '実績・数値・ロゴは根拠と公開同意がある場合のみ掲載してください。', save: '保存', delete: '削除', new_ent: '新規項目', ent_rule: '公式パートナー・認定は契約・承認確認後に published にしてください。', staff_h: '管理者アカウント', role: '権限', staff_help: '対象者が先にアカウントを作成する必要があります。owner のみ変更可。', remove: '権限削除', apply: '適用', purge_h: '保存期間超過の削除', purge_p: 'プライバシーポリシーの保存期間を過ぎたお問い合わせを削除します（owner、最低30日）。', days_older: '日以上前', ent_help: 'facility: seongsu / select / japan',
      saved: '保存しました。', err: '失敗しました: ', confirm_del: '削除しますか？元に戻せません。', signup_ok: '登録しました。確認メールが届いた場合は認証後にログインしてください。', bad_code: 'コードが正しくありません。', owner_now: '最初の owner として登録されました。', files: '添付', fields: '詳細項目', message: '内容', contact: '連絡先', memo: 'メモ', assignee: '担当者', history: '変更履歴', open: '開く', source: '流入', bad_json: 'JSON形式が正しくありません。', purged: '件削除', viewer_ro: '閲覧専用です。' },
    zh: { t_inq: '咨询', t_posts: '洞察', t_ent: '状态·合作', t_staff: '管理员', logout: '退出', login_h: '管理员登录', login_p: '使用邮箱和密码登录后，需要验证器应用（两步验证）。', email: '邮箱', password: '密码', login: '登录', signup: '创建账号', mfa_h: '两步验证', mfa_enroll_p: '用验证器应用扫描二维码，然后输入 6 位验证码。', mfa_verify_p: '请输入验证器应用中的 6 位验证码。', verify: '确认', denied_h: '无访问权限', denied_p: '该账号未登记为管理员，请联系负责人。', all_status: '全部状态', all_kind: '全部类型', all_lang: '全部语言', country: '国家', search: '姓名·邮箱·公司·受理号', reload: '刷新', csv: '导出 CSV', c_date: '受理', c_ref: '受理号', c_kind: '类型', c_name: '姓名·公司', c_lang: '语言', c_status: '状态', c_assignee: '负责人', c_title: '标题', c_updated: '更新', empty: '暂无咨询。', new_post: '新文章', category: '分类', summary: '摘要', cover: '封面图片 URL', body: '正文（空行分段）', post_rule: '业绩、数据、标志须有依据并获公开同意后方可发布。', save: '保存', delete: '删除', new_ent: '新项目', ent_rule: '官方合作与认证须确认合同或批准后再设为 published。', staff_h: '管理员账号', role: '权限', staff_help: '对方需先创建账号，仅 owner 可修改。', remove: '移除权限', apply: '应用', purge_h: '删除超期咨询', purge_p: '删除超过隐私政策保存期限的咨询（owner，至少 30 天）。', days_older: '天以前', ent_help: 'facility: seongsu / select / japan',
      saved: '已保存。', err: '失败：', confirm_del: '确定删除？无法恢复。', signup_ok: '已提交注册。如收到确认邮件，请验证后登录。', bad_code: '验证码不正确。', owner_now: '已登记为首位 owner。', files: '附件', fields: '详细项目', message: '内容', contact: '联系方式', memo: '备注', assignee: '负责人', history: '变更记录', open: '打开', source: '来源', bad_json: 'JSON 格式不正确。', purged: ' 条已删除', viewer_ro: '只读权限。' }
  };
  var KIND = { brand: { ko: '입점·해외진출', en: 'Expansion', ja: '出店・海外進出', zh: '入驻·出海' }, ads: { ko: '광고대행', en: 'Advertising', ja: '広告運用', zh: '广告' }, center: { ko: '센터 방문', en: 'Center visit', ja: 'センター見学', zh: '参观中心' }, creator: { ko: '크리에이터', en: 'Creator', ja: 'クリエイター', zh: '达人' }, partner: { ko: '파트너', en: 'Partner', ja: 'パートナー', zh: '合作' }, logistics: { ko: '물류', en: 'Logistics', ja: '物流', zh: '物流' }, general: { ko: '일반', en: 'General', ja: '一般', zh: '一般' } };
  var L = 'ko';
  try { L = localStorage.getItem('bistra_admin_lang') || (navigator.language || 'ko').slice(0, 2); } catch (e) {}
  if (!I[L]) L = 'ko';
  function tr(k) { return (I[L] && I[L][k]) || I.ko[k] || k; }
  function applyLang() {
    document.documentElement.lang = L === 'zh' ? 'zh-Hans' : L;
    $('#ui-lang').value = L;
    $$('[data-i]').forEach(function (el) { el.textContent = tr(el.dataset.i); });
    $$('[data-ip]').forEach(function (el) { el.placeholder = tr(el.dataset.ip); });
    var ks = $('#q-kind'); var cur = ks.value;
    ks.innerHTML = '<option value="">' + esc(tr('all_kind')) + '</option>' + Object.keys(KIND).map(function (k) { return '<option value="' + k + '">' + esc(KIND[k][L]) + '</option>'; }).join('');
    ks.value = cur;
    if (STATE.rows) renderInq();
  }
  $('#ui-lang').addEventListener('change', function () { L = this.value; try { localStorage.setItem('bistra_admin_lang', L); } catch (e) {} applyLang(); });

  var STATE = { role: null, rows: null, sel: null, email: '' };
  function show(id) {
    ['v-login', 'v-mfa', 'v-denied', 'v-inq', 'v-posts', 'v-ent', 'v-staff'].forEach(function (v) { $('#' + v).hidden = v !== id; });
  }
  function msg(el, text, ok) { el.textContent = text || ''; el.classList.toggle('ok', !!ok); }
  function fmt(d) { if (!d) return ''; var x = new Date(d); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2) + ' ' + ('0' + x.getHours()).slice(-2) + ':' + ('0' + x.getMinutes()).slice(-2); }

  /* ---------- auth flow ---------- */
  async function route() {
    var s = (await sb.auth.getSession()).data.session;
    $('#tabs').hidden = true; $('#logout').hidden = !s; $('#who').textContent = s ? s.user.email : '';
    if (!s) { show('v-login'); return; }
    STATE.email = s.user.email;
    var aal = (await sb.auth.mfa.getAuthenticatorAssuranceLevel()).data || {};
    if (aal.currentLevel !== 'aal2') { await startMfa(); return; }
    var claim = await sb.rpc('bistra_claim_owner');
    if (claim.data === 'owner') alert(tr('owner_now'));
    var role = await sb.rpc('bistra_role');
    STATE.role = role.data || null;
    if (!STATE.role) { show('v-denied'); return; }
    $('#who').textContent = s.user.email + ' · ' + STATE.role;
    $('#tabs').hidden = false;
    document.body.classList.toggle('ro', STATE.role === 'viewer');
    openTab(location.hash.slice(1) || 'inq');
  }

  var MFA = { factorId: null };
  async function startMfa() {
    show('v-mfa'); msg($('#mfa-msg'), '');
    var f = (await sb.auth.mfa.listFactors()).data || {};
    var verified = (f.totp || []).filter(function (x) { return x.status === 'verified'; });
    if (verified.length) { MFA.factorId = verified[0].id; $('#mfa-enroll').hidden = true; $('#mfa-verify-p').hidden = false; return; }
    // clear stale unverified factors, then enroll
    for (var i = 0; i < (f.all || []).length; i++) if (f.all[i].status !== 'verified') await sb.auth.mfa.unenroll({ factorId: f.all[i].id });
    var en = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'BISTRA ' + Date.now() });
    if (en.error) { msg($('#mfa-msg'), tr('err') + en.error.message); return; }
    MFA.factorId = en.data.id;
    $('#mfa-enroll').hidden = false; $('#mfa-verify-p').hidden = true;
    $('#mfa-qr').innerHTML = '<img alt="QR" src="' + en.data.totp.qr_code + '">';
    $('#mfa-secret').textContent = en.data.totp.secret;
  }
  $('#f-mfa').addEventListener('submit', async function (e) {
    e.preventDefault();
    var b = this.querySelector('button'); b.disabled = true;
    var r = await sb.auth.mfa.challengeAndVerify({ factorId: MFA.factorId, code: this.code.value.trim() });
    b.disabled = false;
    if (r.error) { msg($('#mfa-msg'), tr('bad_code')); return; }
    this.reset(); route();
  });
  $('#f-login').addEventListener('submit', async function (e) {
    e.preventDefault();
    var b = this.querySelector('button[type=submit]'); b.disabled = true;
    var r = await sb.auth.signInWithPassword({ email: this.email.value.trim(), password: this.password.value });
    b.disabled = false;
    if (r.error) { msg($('#login-msg'), tr('err') + r.error.message); return; }
    this.password.value = ''; route();
  });
  $('#signup').addEventListener('click', async function () {
    var f = $('#f-login');
    if (!f.reportValidity()) return;
    var r = await sb.auth.signUp({ email: f.email.value.trim(), password: f.password.value, options: { emailRedirectTo: location.href.split('#')[0] } });
    if (r.error) { msg($('#login-msg'), tr('err') + r.error.message); return; }
    if (r.data.session) route(); else msg($('#login-msg'), tr('signup_ok'), true);
  });
  $('#logout').addEventListener('click', async function () { await sb.auth.signOut(); STATE = { role: null, rows: null }; route(); });

  /* ---------- tabs ---------- */
  function openTab(t) {
    if (['inq', 'posts', 'ent', 'staff'].indexOf(t) < 0) t = 'inq';
    $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === t); });
    show('v-' + t);
    history.replaceState(null, '', '#' + t);
    ({ inq: loadInq, posts: loadPosts, ent: loadEnt, staff: loadStaff })[t]();
  }
  $$('#tabs button').forEach(function (b) { b.addEventListener('click', function () { openTab(b.dataset.tab); }); });

  /* ---------- inquiries ---------- */
  async function loadInq() {
    var q = sb.from('bistra_inquiries').select('*').order('created_at', { ascending: false }).limit(1000);
    var st = $('#q-status').value, kd = $('#q-kind').value, lg = $('#q-lang').value;
    if (st) q = q.eq('status', st); if (kd) q = q.eq('kind', kd); if (lg) q = q.eq('lang', lg);
    var r = await q;
    if (r.error) { alert(tr('err') + r.error.message); return; }
    STATE.rows = r.data; renderInq();
  }
  function filtered() {
    var c = $('#q-country').value.trim().toLowerCase(), t = $('#q-text').value.trim().toLowerCase();
    return (STATE.rows || []).filter(function (x) {
      if (c && String(x.country).toLowerCase().indexOf(c) < 0) return false;
      if (t && [x.name, x.email, x.phone, x.company, x.ref].join(' ').toLowerCase().indexOf(t) < 0) return false;
      return true;
    });
  }
  function renderInq() {
    var rows = filtered();
    $('#inq-empty').hidden = rows.length > 0;
    $('#inq-tbl tbody').innerHTML = rows.map(function (x) {
      return '<tr data-id="' + x.id + '"' + (STATE.sel === x.id ? ' class="sel"' : '') + '><td>' + esc(fmt(x.created_at)) + '</td><td class="mono small">' + esc(x.ref) + '</td><td>' + esc((KIND[x.kind] || {})[L] || x.kind) +
        '</td><td><b>' + esc(x.name) + '</b><br><span class="muted small">' + esc(x.company) + '</span></td><td>' + esc(x.lang) + '</td><td><span class="pill ' + x.status + '">' + x.status + '</span></td><td>' + esc(x.assignee) + '</td></tr>';
    }).join('');
  }
  ['q-status', 'q-kind', 'q-lang'].forEach(function (id) { $('#' + id).addEventListener('change', loadInq); });
  ['q-country', 'q-text'].forEach(function (id) { $('#' + id).addEventListener('input', renderInq); });
  $('#q-reload').addEventListener('click', loadInq);
  $('#inq-tbl tbody').addEventListener('click', function (e) { var tr_ = e.target.closest('tr'); if (tr_) openInq(tr_.dataset.id); });

  async function openInq(id) {
    var x = (STATE.rows || []).filter(function (r) { return r.id === id; })[0]; if (!x) return;
    STATE.sel = id; renderInq();
    var d = $('#inq-detail'); d.hidden = false;
    var fields = Object.keys(x.fields || {}).map(function (k) { var v = x.fields[k]; return '<dt>' + esc(k) + '</dt><dd>' + esc(Array.isArray(v) ? v.join(', ') : v) + '</dd>'; }).join('');
    var files = (x.files || []).map(function (f, i) { return '<li><a href="#" data-file="' + esc(f.path) + '">' + esc(f.name) + '</a> <span class="muted small">' + Math.round((f.size || 0) / 1024) + 'KB</span></li>'; }).join('');
    var ro = STATE.role === 'viewer';
    d.innerHTML = '<h2>' + esc(x.name) + ' <span class="pill ' + x.status + '">' + x.status + '</span></h2><p class="mono small muted">' + esc(x.ref) + ' · ' + esc(fmt(x.created_at)) + '</p>' +
      '<dl><dt>' + tr('c_kind') + '</dt><dd>' + esc((KIND[x.kind] || {})[L] || x.kind) + '</dd><dt>' + tr('contact') + '</dt><dd>' + esc(x.email) + (x.email && x.phone ? '<br>' : '') + esc(x.phone) + '</dd>' +
      '<dt>company</dt><dd>' + esc(x.company) + '</dd><dt>' + tr('country') + '</dt><dd>' + esc(x.country) + '</dd><dt>' + tr('c_lang') + '</dt><dd>' + esc(x.lang) + '</dd>' + fields +
      '<dt>' + tr('source') + '</dt><dd class="small">' + esc(x.source) + '</dd></dl>' +
      '<h3 class="small muted">' + tr('message') + '</h3><pre>' + esc(x.message) + '</pre>' +
      (files ? '<h3 class="small muted" style="margin-top:14px">' + tr('files') + '</h3><ul>' + files + '</ul>' : '') +
      '<form class="stack" id="inq-form" style="margin-top:16px">' +
      '<div class="row2"><label>' + tr('c_status') + '<select name="status"' + (ro ? ' disabled' : '') + '>' + ['new', 'review', 'replied', 'closed'].map(function (s) { return '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' +
      '<label>' + tr('assignee') + '<input name="assignee" maxlength="80" value="' + esc(x.assignee) + '"' + (ro ? ' disabled' : '') + '></label></div>' +
      '<label>' + tr('memo') + '<textarea name="memo" rows="4" maxlength="4000"' + (ro ? ' disabled' : '') + '>' + esc(x.memo) + '</textarea></label>' +
      (ro ? '<p class="hint">' + tr('viewer_ro') + '</p>' : '<div class="row"><button class="a-btn" type="submit">' + tr('save') + '</button>' + (STATE.role === 'owner' ? '<button class="a-btn ghost danger" type="button" id="inq-del">' + tr('delete') + '</button>' : '') + '</div>') +
      '<p class="msg" id="inq-msg" role="alert"></p></form><div class="log" id="inq-log"></div>';
    $$('[data-file]', d).forEach(function (a) {
      a.addEventListener('click', async function (e) {
        e.preventDefault();
        var r = await sb.storage.from('bistra-uploads').createSignedUrl(a.dataset.file, 300);
        if (r.error) { alert(tr('err') + r.error.message); return; }
        window.open(r.data.signedUrl, '_blank', 'noopener');
      });
    });
    var f = $('#inq-form');
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      var patch = { status: f.status.value, assignee: f.assignee.value.trim(), memo: f.memo.value };
      var r = await sb.from('bistra_inquiries').update(patch).eq('id', id).select().single();
      if (r.error) { msg($('#inq-msg'), tr('err') + r.error.message); return; }
      STATE.rows = STATE.rows.map(function (z) { return z.id === id ? r.data : z; });
      renderInq(); openInq(id); setTimeout(function () { var m = $('#inq-msg'); if (m) msg(m, tr('saved'), true); }, 50);
    });
    var del = $('#inq-del');
    if (del) del.addEventListener('click', async function () {
      if (!confirm(tr('confirm_del'))) return;
      var paths = (x.files || []).map(function (f) { return f.path; });
      if (paths.length) await sb.storage.from('bistra-uploads').remove(paths);
      var r = await sb.from('bistra_inquiries').delete().eq('id', id);
      if (r.error) { msg($('#inq-msg'), tr('err') + r.error.message); return; }
      d.hidden = true; STATE.sel = null; loadInq();
    });
    var lg = await sb.from('bistra_inquiry_log').select('*').eq('inquiry_id', id).order('created_at', { ascending: false }).limit(50);
    $('#inq-log').innerHTML = '<b>' + tr('history') + '</b>' + (lg.data || []).map(function (l) { return '<div>' + esc(fmt(l.created_at)) + ' · ' + esc(l.actor) + ' · ' + esc(l.action) + ' ' + esc(JSON.stringify(l.detail)) + '</div>'; }).join('');
  }

  $('#q-csv').addEventListener('click', function () {
    var rows = filtered();
    var cols = ['created_at', 'ref', 'kind', 'lang', 'status', 'assignee', 'name', 'company', 'email', 'phone', 'country', 'message', 'fields', 'memo'];
    var csv = cols.join(',') + '\n' + rows.map(function (r) {
      return cols.map(function (c) { var v = r[c]; if (typeof v === 'object' && v) v = JSON.stringify(v); v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'bistra-inquiries-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  /* ---------- posts ---------- */
  var POSTS = [];
  async function loadPosts() {
    var q = sb.from('bistra_posts').select('*').order('updated_at', { ascending: false });
    var lg = $('#p-lang').value; if (lg) q = q.eq('lang', lg);
    var r = await q; POSTS = r.data || [];
    $('#p-tbl tbody').innerHTML = POSTS.map(function (p) { return '<tr data-id="' + p.id + '"><td class="mono small">' + esc(p.slug) + '</td><td>' + p.lang + '</td><td>' + esc(p.title) + '</td><td><span class="pill">' + p.status + '</span></td><td class="small">' + esc(fmt(p.updated_at)) + '</td></tr>'; }).join('');
  }
  $('#p-lang').addEventListener('change', loadPosts);
  function fillForm(form, obj) { Array.prototype.forEach.call(form.elements, function (el) { if (el.name && obj && el.name in obj) el.value = typeof obj[el.name] === 'object' && obj[el.name] !== null ? JSON.stringify(obj[el.name], null, 2) : (obj[el.name] == null ? '' : obj[el.name]); }); }
  $('#p-new').addEventListener('click', function () { var f = $('#p-form'); f.reset(); f.id.value = ''; f.hidden = false; $('#p-del').hidden = true; msg($('#p-msg'), ''); });
  $('#p-tbl tbody').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (!r) return; var p = POSTS.filter(function (x) { return x.id === r.dataset.id; })[0]; var f = $('#p-form'); f.reset(); fillForm(f, p); f.hidden = false; $('#p-del').hidden = false; msg($('#p-msg'), ''); });
  $('#p-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = this, row = { slug: f.slug.value.trim(), lang: f.lang.value, category: f.category.value.trim() || 'guide', status: f.status.value, title: f.title.value.trim(), summary: f.summary.value.trim(), cover: f.cover.value.trim(), body: f.body.value, updated_at: new Date().toISOString() };
    if (row.status === 'published') { var old = POSTS.filter(function (x) { return x.id === f.id.value; })[0]; row.published_at = (old && old.published_at) || new Date().toISOString(); }
    var r = f.id.value ? await sb.from('bistra_posts').update(row).eq('id', f.id.value).select().single() : await sb.from('bistra_posts').insert(row).select().single();
    if (r.error) { msg($('#p-msg'), tr('err') + r.error.message); return; }
    f.id.value = r.data.id; $('#p-del').hidden = false; msg($('#p-msg'), tr('saved'), true); loadPosts();
  });
  $('#p-del').addEventListener('click', async function () {
    var id = $('#p-form').id.value; if (!id || !confirm(tr('confirm_del'))) return;
    var r = await sb.from('bistra_posts').delete().eq('id', id);
    if (r.error) { msg($('#p-msg'), tr('err') + r.error.message); return; }
    $('#p-form').hidden = true; loadPosts();
  });

  /* ---------- entities ---------- */
  var ENTS = [];
  async function loadEnt() {
    var r = await sb.from('bistra_entities').select('*').order('kind').order('key'); ENTS = r.data || [];
    $('#e-tbl tbody').innerHTML = ENTS.map(function (p) { return '<tr data-id="' + p.id + '"><td>' + p.kind + '</td><td class="mono small">' + esc(p.key) + '</td><td><span class="pill">' + p.status + '</span></td><td class="small">' + esc(fmt(p.updated_at)) + '</td></tr>'; }).join('');
  }
  $('#e-new').addEventListener('click', function () { var f = $('#e-form'); f.reset(); f.id.value = ''; f.data.value = '{\n  "status": {"ko": "", "en": "", "ja": "", "zh": ""}\n}'; f.hidden = false; $('#e-del').hidden = true; msg($('#e-msg'), ''); });
  $('#e-tbl tbody').addEventListener('click', function (e) { var r = e.target.closest('tr'); if (!r) return; var p = ENTS.filter(function (x) { return x.id === r.dataset.id; })[0]; var f = $('#e-form'); f.reset(); fillForm(f, p); f.hidden = false; $('#e-del').hidden = false; msg($('#e-msg'), ''); });
  $('#e-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = this, data;
    try { data = JSON.parse(f.data.value || '{}'); } catch (x) { msg($('#e-msg'), tr('bad_json')); return; }
    var row = { kind: f.kind.value, key: f.key.value.trim(), status: f.status.value, data: data, updated_at: new Date().toISOString() };
    var r = f.id.value ? await sb.from('bistra_entities').update(row).eq('id', f.id.value).select().single() : await sb.from('bistra_entities').insert(row).select().single();
    if (r.error) { msg($('#e-msg'), tr('err') + r.error.message); return; }
    f.id.value = r.data.id; $('#e-del').hidden = false; msg($('#e-msg'), tr('saved'), true); loadEnt();
  });
  $('#e-del').addEventListener('click', async function () {
    var id = $('#e-form').id.value; if (!id || !confirm(tr('confirm_del'))) return;
    var r = await sb.from('bistra_entities').delete().eq('id', id);
    if (r.error) { msg($('#e-msg'), tr('err') + r.error.message); return; }
    $('#e-form').hidden = true; loadEnt();
  });

  /* ---------- staff ---------- */
  async function loadStaff() {
    var r = await sb.from('bistra_admins').select('*').order('created_at');
    $('#s-tbody').innerHTML = (r.data || []).map(function (a) { return '<tr><td>' + esc(a.email) + '</td><td><span class="pill">' + a.role + '</span></td><td class="small">' + esc(fmt(a.created_at)) + '</td></tr>'; }).join('');
    var owner = STATE.role === 'owner';
    $$('#s-form input, #s-form select, #s-form button, #purge-form input, #purge-form button').forEach(function (el) { el.disabled = !owner; });
  }
  $('#s-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var r = await sb.rpc('bistra_set_admin', { p_email: this.email.value.trim(), p_role: this.role.value });
    if (r.error) { msg($('#s-msg'), tr('err') + r.error.message); return; }
    msg($('#s-msg'), String(r.data), r.data === 'ok'); loadStaff();
  });
  $('#purge-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!confirm(tr('confirm_del'))) return;
    var r = await sb.rpc('bistra_purge', { p_days: parseInt(this.days.value, 10) });
    if (r.error) { msg($('#purge-msg'), tr('err') + r.error.message); return; }
    msg($('#purge-msg'), r.data + tr('purged'), true);
  });

  applyLang();
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') route(); });
  route();
})();
