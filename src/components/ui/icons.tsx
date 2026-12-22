'use client';

import * as React from 'react';
import {
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Circle,
  Plus,
  Minus,
  Search,
  Menu,
  Moon,
  Sun,
  Bell,
  MessageSquare,
  Home,
  User,
  Settings,
  LogOut,
  LayoutDashboard,
  Building,
  DollarSign,
  FileText,
  Star,
  Shield,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Eye,
  Edit,
  Trash,
  Download,
  Upload,
  Filter,
  MoreHorizontal,
  MoreVertical,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  HelpCircle,
  CreditCard,
  Banknote,
  Receipt,
  Package,
  Truck,
  Users,
  UserPlus,
  UserMinus,
  UserCheck,
  UserX,
  Lock,
  Unlock,
  Key,
  Fingerprint,
  Database,
  Server,
  Globe,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Image,
  Video,
  VideoOff,
  Music,
  Film,
  Gamepad2,
  Cpu,
  HardDrive,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Printer,
  Keyboard,
  Mouse,
  Headphones,
  Speaker,
  Mic as Microphone,
  Webcam,
  ScanLine as Scanner,
} from 'lucide-react';

// Re-export all icons for convenience
export {
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Circle,
  Plus,
  Minus,
  Search,
  Menu,
  Moon,
  Sun,
  Bell,
  MessageSquare,
  Home,
  User,
  Settings,
  LogOut,
  LayoutDashboard,
  Building,
  DollarSign,
  FileText,
  Star,
  Shield,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Eye,
  Edit,
  Trash,
  Download,
  Upload,
  Filter,
  MoreHorizontal,
  MoreVertical,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  HelpCircle,
  CreditCard,
  Banknote,
  Receipt,
  Package,
  Truck,
  Users,
  UserPlus,
  UserMinus,
  UserCheck,
  UserX,
  Lock,
  Unlock,
  Key,
  Fingerprint,
  Database,
  Server,
  Globe,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Image,
  Video,
  VideoOff,
  Music,
  Film,
  Gamepad2,
  Cpu,
  HardDrive,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Printer,
  Keyboard,
  Mouse,
  Headphones,
  Speaker,
  Microphone,
  Webcam,
  Scanner,
};

// Alias for backward compatibility
export const ChevronDownIcon = ChevronDown;
export const ChevronUpIcon = ChevronUp;
export const ChevronLeftIcon = ChevronLeft;
export const ChevronRightIcon = ChevronRight;
export const XIcon = X;
export const CheckIcon = Check;
export const CircleIcon = Circle;
export const PlusIcon = Plus;
export const MinusIcon = Minus;
export const SearchIcon = Search;
export const MenuIcon = Menu;
export const MoonIcon = Moon;
export const SunIcon = Sun;
export const BellIcon = Bell;
export const MessageSquareIcon = MessageSquare;
export const HomeIcon = Home;
export const UserIcon = User;
export const SettingsIcon = Settings;
export const LogOutIcon = LogOut;
export const LayoutDashboardIcon = LayoutDashboard;
export const BuildingIcon = Building;
export const DollarSignIcon = DollarSign;
export const FileTextIcon = FileText;
export const StarIcon = Star;
export const ShieldIcon = Shield;
export const MailIcon = Mail;
export const PhoneIcon = Phone;
export const MapPinIcon = MapPin;
export const CalendarIcon = Calendar;
export const ClockIcon = Clock;
export const EyeIcon = Eye;
export const EditIcon = Edit;
export const TrashIcon = Trash;
export const DownloadIcon = Download;
export const UploadIcon = Upload;
export const FilterIcon = Filter;
export const MoreHorizontalIcon = MoreHorizontal;
export const MoreVerticalIcon = MoreVertical;
export const ArrowRightIcon = ArrowRight;
export const ArrowLeftIcon = ArrowLeft;
export const RefreshCwIcon = RefreshCw;
export const Loader2Icon = Loader2;
export const AlertCircleIcon = AlertCircle;
export const CheckCircleIcon = CheckCircle;
export const XCircleIcon = XCircle;
export const InfoIcon = Info;
export const HelpCircleIcon = HelpCircle;
export const CreditCardIcon = CreditCard;
export const BanknoteIcon = Banknote;
export const ReceiptIcon = Receipt;
export const PackageIcon = Package;
export const TruckIcon = Truck;
export const UsersIcon = Users;
export const UserPlusIcon = UserPlus;
export const UserMinusIcon = UserMinus;
export const UserCheckIcon = UserCheck;
export const UserXIcon = UserX;
export const LockIcon = Lock;
export const UnlockIcon = Unlock;
export const KeyIcon = Key;
export const FingerprintIcon = Fingerprint;
export const DatabaseIcon = Database;
export const ServerIcon = Server;
export const GlobeIcon = Globe;
export const WifiIcon = Wifi;
export const WifiOffIcon = WifiOff;
export const BatteryIcon = Battery;
export const BatteryChargingIcon = BatteryCharging;
export const Volume2Icon = Volume2;
export const VolumeXIcon = VolumeX;
export const MicIcon = Mic;
export const MicOffIcon = MicOff;
export const CameraIcon = Camera;
export const CameraOffIcon = CameraOff;
export const ImageIcon = Image;
export const VideoIcon = Video;
export const VideoOffIcon = VideoOff;
export const MusicIcon = Music;
export const FilmIcon = Film;
export const Gamepad2Icon = Gamepad2;
export const CpuIcon = Cpu;
export const HardDriveIcon = HardDrive;
export const MonitorIcon = Monitor;
export const SmartphoneIcon = Smartphone;
export const TabletIcon = Tablet;
export const LaptopIcon = Laptop;
export const PrinterIcon = Printer;
export const ScannerIcon = Scanner;
export const KeyboardIcon = Keyboard;
export const MouseIcon = Mouse;
export const HeadphonesIcon = Headphones;
export const SpeakerIcon = Speaker;
export const MicrophoneIcon = Microphone;
export const WebcamIcon = Webcam;