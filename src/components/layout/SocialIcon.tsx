import { FacebookLogo, InstagramLogo, TiktokLogo, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";

const icons = { facebook: FacebookLogo, instagram: InstagramLogo, tiktok: TiktokLogo, whatsapp: WhatsappLogo } as const;

export function SocialIcon({ id, size = 20 }: { id: string; size?: number }) {
  const Icon = icons[id as keyof typeof icons] ?? WhatsappLogo;
  return <Icon size={size} aria-hidden />;
}
