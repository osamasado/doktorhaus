import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
// import {Prism as SyntaxHighlighter} from 'prism-react-renderer';
// import {ClipboardIcon} from '@heroicons/react/24/outline';
// import Image from "next/image";

interface RichTextRendererProps {
    content: string;
}
const RichTextRenderer = ({content}: RichTextRendererProps) => {
    return (
        <div
            className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-a:text-blue-600 hover:prose-a:text-blue-800 prose-img:rounded-lg">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                // components={{
                //     code({inline, className, children, ...props}) {
                //         const match = /language-(\w+)/.exec(className || '');
                //         return !inline && match ? (
                //             <div className="relative">
                //                 <SyntaxHighlighter
                //                     language={match[1]}
                //                     PreTag="div"
                //                     className="rounded-lg text-sm"
                //                 >
                //                     {String(children).replace(/\n$/, '')}
                //                 </SyntaxHighlighter>
                //                 <button
                //                     onClick={() => navigator.clipboard.writeText(String(children))}
                //                     className="absolute top-2 right-2 p-1 rounded bg-gray-100 hover:bg-gray-200"
                //                 >
                //                     <ClipboardIcon className="w-4 h-4"/>
                //                 </button>
                //             </div>
                //         ) : (
                //             <code className={className} {...props}>
                //                 {children}
                //             </code>
                //         );
                //     },
                //     img: ({src, alt}) => (
                //         <div className="my-4">
                //             <Image
                //                 src={src}
                //                 alt={alt}
                //                 className="rounded-lg shadow-md w-full max-h-96 object-contain"
                //                 loading="lazy"
                //                 width={500}
                //                 height={300}
                //             />
                //             {alt && <p className="text-center text-sm text-gray-500 mt-2">{alt}</p>}
                //         </div>
                //     ),
                //     // p: ({ _, ...props }) => <p className="text-left" {...props} />,
                //     // ul: ({ _, ...props }) => <ul className="text-left" {...props} />,
                // }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
};

export default RichTextRenderer;