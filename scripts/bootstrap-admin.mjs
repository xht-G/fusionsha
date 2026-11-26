// 融合杀 · Supabase 初始化管理员
// 用法：
//   SUPABASE_URL=https://xxxx.supabase.co \
//   SUPABASE_SERVICE_ROLE_KEY=... \
//   ROOT_PASSWORD=你的初始密码 \
//   node scripts/bootstrap-admin.mjs
// 该脚本只应在自己的机器上运行，service role key 不要写进前端或提交到仓库。

const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const accountId = process.env.ROOT_ACCOUNT_ID || 'root';
const gameName = process.env.ROOT_GAME_NAME || 'root';
const password = process.env.ROOT_PASSWORD || '';

if (!url || !serviceKey || !password) {
  console.error('缺少 SUPABASE_URL、SUPABASE_SERVICE_ROLE_KEY 或 ROOT_PASSWORD。');
  process.exit(1);
}
if (!/^[A-Za-z0-9_]{3,20}$/.test(accountId)) {
  console.error('ROOT_ACCOUNT_ID 只能包含英文大小写字母、数字和下划线，长度 3-20。');
  process.exit(1);
}

const email = `${accountId.toLowerCase()}@players.fusionsha.app`;
const authHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json'
};

async function readJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

async function findUser() {
  for (let page = 1; page <= 20; page += 1) {
    const res = await fetch(`${url}/auth/v1/admin/users?page=${page}&per_page=1000`, {
      headers: authHeaders
    });
    if (!res.ok) throw new Error(`读取用户失败：${res.status} ${await res.text()}`);
    const data = await readJson(res);
    const users = data?.users || [];
    const found = users.find((u) => (u.email || '').toLowerCase() === email);
    if (found) return found;
    if (users.length < 1000) return null;
  }
  return null;
}

async function ensureAuthUser() {
  let existing = await findUser();
  if (existing) {
    const res = await fetch(`${url}/auth/v1/admin/users/${existing.id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        password,
        email_confirm: true,
        user_metadata: { account_id: accountId, game_name: gameName }
      })
    });
    if (!res.ok) throw new Error(`更新管理员密码失败：${res.status} ${await res.text()}`);
    const data = await readJson(res);
    return data?.user || data || existing;
  }

  const res = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { account_id: accountId, game_name: gameName }
    })
  });
  if (!res.ok) throw new Error(`创建管理员失败：${res.status} ${await res.text()}`);
  return readJson(res);
}

async function ensureProfile(authUser) {
  const id = authUser.id || authUser.user?.id;
  if (!id) throw new Error('管理员用户没有返回 id。');

  const patch = await fetch(`${url}/rest/v1/profiles?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { ...authHeaders, Prefer: 'return=representation' },
    body: JSON.stringify({
      account_id: accountId,
      game_name: gameName,
      status: 'approved',
      is_admin: true
    })
  });
  if (!patch.ok) throw new Error(`更新管理员资料失败：${patch.status} ${await patch.text()}`);
  const rows = await readJson(patch);
  if (Array.isArray(rows) && rows.length) return rows[0];

  const insert = await fetch(`${url}/rest/v1/profiles`, {
    method: 'POST',
    headers: { ...authHeaders, Prefer: 'return=representation' },
    body: JSON.stringify({
      id,
      account_id: accountId,
      game_name: gameName,
      status: 'approved',
      is_admin: true
    })
  });
  if (!insert.ok) throw new Error(`创建管理员资料失败：${insert.status} ${await insert.text()}`);
  const created = await readJson(insert);
  return Array.isArray(created) ? created[0] : created;
}

try {
  const authUser = await ensureAuthUser();
  const profile = await ensureProfile(authUser);
  console.log(`管理员已就绪：${profile.account_id} / ${profile.game_name}（${profile.id}）`);
  console.log('请登录后尽快修改初始密码。');
} catch (error) {
  console.error(error.message || error);
  process.exit(1);
}
