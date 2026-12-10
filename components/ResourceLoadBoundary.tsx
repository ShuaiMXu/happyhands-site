import React from "react";
import { Button } from "../packages/ui";

type Props = { zh: boolean; main?: boolean; children: React.ReactNode };

export class ResourceLoadBoundary extends React.Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { zh, main, children } = this.props;
    if (!this.state.failed) return children;
    const content = <>
      <p role="alert">{zh ? "资源未能加载。" : "The resource could not load."}</p>
      <Button onClick={() => location.reload()}>{zh ? "重新加载页面" : "Reload page"}</Button>
    </>;
    return main ? <main id="catalog-main" className="collections-library resource-directory">{content}</main> : content;
  }
}
