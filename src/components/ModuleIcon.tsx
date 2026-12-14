import {
  BarChart3,
  BookOpen,
  Box,
  Code2,
  Database,
  GitBranch,
  HardDrive,
  Layers,
  LifeBuoy,
  Network,
  Radio,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';

interface ModuleIconProps {
  name: string;
  className?: string;
}

export function ModuleIcon({ name, className = 'w-5 h-5' }: ModuleIconProps) {
  switch (name) {
    case 'Network':
      return <Network className={className} aria-hidden="true" />;
    case 'GitBranch':
      return <GitBranch className={className} aria-hidden="true" />;
    case 'Radio':
      return <Radio className={className} aria-hidden="true" />;
    case 'Zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'Database':
      return <Database className={className} aria-hidden="true" />;
    case 'Layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'BarChart3':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'Terminal':
      return <Terminal className={className} aria-hidden="true" />;
    case 'Box':
      return <Box className={className} aria-hidden="true" />;
    case 'Server':
      return <Server className={className} aria-hidden="true" />;
    case 'Workflow':
      return <Workflow className={className} aria-hidden="true" />;
    case 'Code2':
      return <Code2 className={className} aria-hidden="true" />;
    case 'HardDrive':
      return <HardDrive className={className} aria-hidden="true" />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'LifeBuoy':
      return <LifeBuoy className={className} aria-hidden="true" />;
    default:
      return <BookOpen className={className} aria-hidden="true" />;
  }
}
