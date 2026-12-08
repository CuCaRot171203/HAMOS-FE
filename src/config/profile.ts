import fssLogo from '../assets/brands/fss.svg'
import fptSoftwareLogo from '../assets/brands/fpt-software.png'
import fptIsLogo from '../assets/brands/fpt-is.svg'
import misaLogo from '../assets/brands/misa.svg'
import fptUniversityLogo from '../assets/brands/fpt-university.png'

export type LocalizedText = { vi: string; en: string }
export interface ProfileEntry {
  id: string
  title: LocalizedText
  organization: LocalizedText
  description: LocalizedText
  logo: string | null
  image?: string | null
  current?: boolean
}
export const profile = {
  portrait: null as string | null,
  experience: [
    {
      id: 'fpt-software',
      title: { vi: 'Fullstack developer', en: 'Fullstack developer' },
      organization: { vi: 'FPT Software', en: 'FPT Software' },
      description: { vi: '', en: '' },
      logo: fptSoftwareLogo,
    },
    {
      id: 'c4k',
      title: { vi: 'Fullstack developer', en: 'Fullstack developer' },
      organization: { vi: 'C4K PRODUCTION', en: 'C4K PRODUCTION' },
      description: { vi: '', en: '' },
      logo: null,
    },
    {
      id: 'misa',
      title: { vi: 'Fullstack developer', en: 'Fullstack developer' },
      organization: { vi: 'MISA', en: 'MISA' },
      description: { vi: '', en: '' },
      logo: misaLogo,
    },
    {
      id: 'fpt-is',
      title: { vi: 'Fullstack developer', en: 'Fullstack developer' },
      organization: { vi: 'FPT IS', en: 'FPT IS' },
      description: { vi: '', en: '' },
      logo: fptIsLogo,
    },
    {
      id: '2tlab',
      title: { vi: 'Fullstack developer', en: 'Fullstack developer' },
      organization: { vi: '2TLAB', en: '2TLAB' },
      description: { vi: '', en: '' },
      logo: null,
      current: true,
    },
    {
      id: 'fss',
      title: { vi: 'Fullstack developer', en: 'Fullstack developer' },
      organization: { vi: 'FSS', en: 'FSS' },
      description: {
        vi: 'Hiện đang làm việc tại Công ty Cổ phần Giải pháp Phần mềm Tài chính.',
        en: 'Currently working at Financial Software Solutions.',
      },
      logo: fssLogo,
      current: true,
    },
  ] satisfies ProfileEntry[],
  education: [
    {
      id: 'fpt-university',
      title: { vi: 'Công nghệ thông tin', en: 'Information Technology' },
      organization: { vi: 'Đại học FPT Hà Nội', en: 'FPT University, Hanoi' },
      description: {
        vi: '',
        en: '',
      },
      logo: fptUniversityLogo,
      image: null as string | null,
    },
  ] satisfies ProfileEntry[],
}
