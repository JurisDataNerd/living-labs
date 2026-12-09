export const PARTNER_CAMPUSES = [
  {
    code: 'ugm',
    shortName: 'UGM',
    fullName: 'Universitas Gadjah Mada',
    logo: '/ugm.webp',
    alt: 'Logo Universitas Gadjah Mada',
  },
  {
    code: 'ubn',
    shortName: 'UBN',
    fullName: 'Universitas Banten',
    logo: '/ubn.png',
    alt: 'Logo UBN',
  },
  {
    code: 'unu-jogja',
    shortName: 'UNU Jogja',
    fullName: 'Universitas Nahdlatul Ulama Yogyakarta',
    logo: '/unu.png',
    alt: 'Logo UNU Yogyakarta',
  },
  {
    code: 'unpatti',
    aliases: ['umpati', 'unpatti'],
    shortName: 'UNPATTI',
    fullName: 'Universitas Pattimura',
    logo: '/unpatti.webp',
    alt: 'Logo Universitas Pattimura',
  },
];

export function resolveCampusMeta(campus) {
  if (!campus) return null;
  const code = String(campus.code || '').toLowerCase();
  const name = String(campus.name || '').toLowerCase();

  const match = PARTNER_CAMPUSES.find((item) => {
    if (item.code === code || item.aliases?.includes(code)) return true;
    const short = item.shortName.toLowerCase();
    return name.includes(short) || (item.code === 'unpatti' && name.includes('umpati')) || (item.code === 'unu-jogja' && name.includes('unu'));
  });

  if (!match) {
    return {
      code: campus.code || 'campus',
      shortName: campus.name || 'Kampus',
      fullName: campus.description || campus.name || '',
      logo: null,
      alt: campus.name || 'Logo Kampus',
    };
  }

  return {
    ...match,
    backendCode: campus.code || match.code,
    displayName: match.code === 'unpatti' && name === 'umpati' ? 'UNPATTI' : (campus.name || match.shortName),
  };
}
