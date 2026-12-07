/**
 * 批量记礼解析：一行一个人，写成「姓名 金额」即可。
 * 兼容中文逗号 / 英文逗号 / 空格 / 制表符；金额可带 ¥、元、千分位；
 * 金额为负表示送礼；行尾可跟礼项和日期。
 */
const ITEM_WORDS = ['婚礼', '满月', '白事', '乔迁', '寿宴', '升学'];

function normalizeNumber(raw) {
  const s = String(raw).replace(/[¥￥,，\s]/g, '').replace(/元$/, '');
  if (!s) return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  return null;
}

function normalizeDate(raw) {
  const m = String(raw).match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
  if (!m) return null;
  const mm = String(parseInt(m[2], 10)).padStart(2, '0');
  const dd = String(parseInt(m[3], 10)).padStart(2, '0');
  return m[1] + '-' + mm + '-' + dd;
}

function parseBatch(text, defaults) {
  const d = Object.assign({ direction: 'in', item: '婚礼', date: '' }, defaults || {});
  const ok = [];
  const fail = [];
  const lines = String(text || '').split(/\r?\n/);

  lines.forEach((line, index) => {
    const raw = line.trim();
    if (!raw) return;
    const lineNo = index + 1;
    const tokens = raw.split(/[\s,，、\t]+/).filter(Boolean);

    let amount = null;
    let amountIdx = -1;
    for (let i = 0; i < tokens.length; i++) {
      const n = normalizeNumber(tokens[i]);
      if (n !== null) { amount = n; amountIdx = i; break; }
    }
    if (amount === null || amount === 0) {
      fail.push({ lineNo, raw, reason: '没认出金额' });
      return;
    }

    const nameTokens = tokens.slice(0, amountIdx).join(' ').trim();
    if (!nameTokens) {
      fail.push({ lineNo, raw, reason: '没认出姓名' });
      return;
    }

    let item = d.item;
    let date = d.date;
    tokens.slice(amountIdx + 1).forEach((t) => {
      const dt = normalizeDate(t);
      if (dt) { date = dt; return; }
      if (ITEM_WORDS.indexOf(t) > -1) item = t;
    });

    const isNegative = String(tokens[amountIdx]).trim().indexOf('-') === 0;
    ok.push({
      person: nameTokens,
      amount: Math.abs(amount),
      direction: isNegative ? 'out' : d.direction,
      item,
      date,
      lineNo
    });
  });

  return { ok, fail };
}

module.exports = { parseBatch, normalizeNumber, normalizeDate, ITEM_WORDS };
