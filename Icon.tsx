
import React from 'react';
import { 
  MessageSquare, 
  Code, 
  LayoutDashboard, 
  Settings, 
  Send, 
  Plus, 
  Trash2, 
  Cpu, 
  Zap, 
  Terminal,
  User,
  Bot,
  Copy,
  ChevronRight,
  Menu,
  X,
  Chrome,
  Paperclip,
  Image as ImageIcon,
  FileText,
  XCircle,
  File,
  Sparkles,
  Download,
  Maximize2,
  Mic,
  MicOff,
  Volume2,
  Phone,
  MoreVertical,
  CreditCard,
  Wallet,
  CheckCircle,
  ShieldCheck,
  TrendingUp,
  Banknote
} from 'lucide-react';

const icons = {
  chat: MessageSquare,
  code: Code,
  dashboard: LayoutDashboard,
  settings: Settings,
  send: Send,
  plus: Plus,
  trash: Trash2,
  cpu: Cpu,
  zap: Zap,
  terminal: Terminal,
  user: User,
  bot: Bot,
  copy: Copy,
  chevronRight: ChevronRight,
  menu: Menu,
  close: X,
  google: Chrome,
  paperclip: Paperclip,
  image: ImageIcon,
  fileText: FileText,
  xCircle: XCircle,
  file: File,
  sparkles: Sparkles,
  download: Download,
  expand: Maximize2,
  mic: Mic,
  micOff: MicOff,
  volume: Volume2,
  phone: Phone,
  moreVertical: MoreVertical,
  creditCard: CreditCard,
  wallet: Wallet,
  checkCircle: CheckCircle,
  shield: ShieldCheck,
  trendingUp: TrendingUp,
  bank: Banknote
};

interface IconProps {
  name: keyof typeof icons;
  className?: string;
  size?: number;
}

export const Icon: React.FC<IconProps> = ({ name, className = "", size = 20 }) => {
  const LucideIcon = icons[name];
  return <LucideIcon className={className} size={size} />;
};
