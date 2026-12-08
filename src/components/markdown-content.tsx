import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { isExternalHttpUrl, sanitizeMarkdownUrl } from "@/lib/url-safety";

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={(url) => sanitizeMarkdownUrl(url)}
        components={{
          a: ({ href, children, ...props }) => {
            const safeHref = href ? sanitizeMarkdownUrl(href) : "";
            if (!safeHref) return <span>{children}</span>;
            if (isExternalHttpUrl(safeHref)) {
              return (
                <a href={safeHref} target="_blank" rel="noopener noreferrer" {...props}>
                  {children}
                </a>
              );
            }
            return (
              <a href={safeHref} {...props}>
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
