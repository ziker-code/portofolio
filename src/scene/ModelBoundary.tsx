import { Component, type ReactNode } from "react";

/**
 * Bila model .glb gagal dimuat (jaringan, file rusak), tampilkan versi primitif
 * dan catat ke console. Konten situs tidak ikut terganggu.
 */
export class ModelBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; name: string },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn(`model ${this.props.name} gagal dimuat, memakai bentuk primitif`, error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
