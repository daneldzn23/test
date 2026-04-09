/// <reference types="vite/client" />

declare module '*.svg?react' {
  const content: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  export default content;
}
