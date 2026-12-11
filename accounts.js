const localAccountsKey = 'vetmanager-accounts-v1';
const accountSessionKey = 'vetmanager-account-id';

function localAccounts() {
  const records = JSON.parse(localStorage.getItem(localAccountsKey) || '[]');
  if (!Array.isArray(records)) throw new Error('Formato de cuentas inválido.');
  return records;
}

function restoreLocalAccount() {
  try {
    const id = sessionStorage.getItem(accountSessionKey);
    return id ? localAccounts().find((account) => account.id === id) || null : null;
  } catch {
    return null;
  }
}

async function passwordVerifier(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name:'PBKDF2', hash:'SHA-256', iterations:600000, salt:Uint8Array.from(salt),
  }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2,'0')).join('');
}

async function registerLocalAccount({name,email,password}) {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
  const verifier = await passwordVerifier(password,salt);
  const save = () => {
    const accounts = localAccounts();
    if (accounts.some((account) => account.email === email)) return null;
    const account = {id:'local-'+crypto.randomUUID(),name,email,salt,verifier};
    localStorage.setItem(localAccountsKey,JSON.stringify([...accounts,account]));
    return account;
  };
  return navigator.locks ? navigator.locks.request(localAccountsKey,save) : save();
}

async function authenticateLocalAccount(email,password) {
  const account = localAccounts().find((entry) => entry.email === email);
  return account && await passwordVerifier(password,account.salt) === account.verifier ? account : null;
}

const localPortalOwners = new Map();

function useLocalPortalOwner(account) {
  if (account) localPortalOwners.set(account.id,{id:account.id,name:account.name,email:account.email});
}
