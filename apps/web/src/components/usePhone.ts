import { useEffect, useState } from 'react';

const PHONE = '(max-width: 767px)';

/** Narrower than `md` (768 px): the phone layout (bottom bar, one chat at a time, short session header). */
export function usePhone(): boolean {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE).matches);
  useEffect(() => {
    const m = window.matchMedia(PHONE);
    const on = () => setPhone(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}
