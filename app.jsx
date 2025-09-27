// --- cryptoService logic ---
const obfuscate = (text, key) => {
  if (!text || !key) return '';
  let obfuscated = [];
  for (let i = 0; i < text.length; i++) {
      obfuscated.push(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return obfuscated.join(',');
};

const deobfuscate = (text, key) => {
    if (!text || !key) return '';
    const charCodes = text.trim().split(',').map(code => parseInt(code, 10));
    
    if (charCodes.some(isNaN)) {
        throw new Error("Invalid obfuscated data. Contains non-numeric character codes.");
    }
    
    let decrypted = '';
    for (let i = 0; i < charCodes.length; i++) {
        decrypted += String.fromCharCode(charCodes[i] ^ key.charCodeAt(i % key.length));
    }
    return decrypted;
};

// --- App Component ---
const { useState, useCallback, useMemo } = React;
const MAGIC_STRING = "_!VERIFY!_";

const LockClosedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2-2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
  </svg>
);

const KeyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a4 4 0 100 8 4 4 0 000-8z" clipRule="evenodd" />
  </svg>
);

const ClipboardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const App = () => {
    const [mode, setMode] = useState('html'); // 'html' or 'php'
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [key, setKey] = useState('');
    const [error, setError] = useState('');
    const [toastMessage, setToastMessage] = useState('');
    const [isObfuscated, setIsObfuscated] = useState(false);

    const uiStrings = useMemo(() => {
        if (mode === 'php') {
            return {
                title: 'Key-Based PHP Protector',
                subtitle: 'Protect your server-side PHP code with a secret key.',
                inputLabel: 'Input (PHP Code or Protected File)',
                inputPlaceholder: 'Enter PHP code or the content of a protected .php file here...',
                downloadFileName: 'protected-page.php',
                downloadFileType: 'application/php'
            };
        }
        return {
            title: 'Key-Based HTML Protector',
            subtitle: 'Protect your client-side HTML with a secret key.',
            inputLabel: 'Input (HTML Code or Protected File)',
            inputPlaceholder: 'Enter HTML code or the content of a protected .html file here...',
            downloadFileName: 'protected-page.html',
            downloadFileType: 'text/html'
        };
    }, [mode]);

    React.useEffect(() => {
        setInput(mode === 'html' ? '<h1>Hello World!</h1>\n<p>This is a sample HTML.</p>' : '<?php\n\necho "Hello World!";\n\n?>');
        setOutput('');
        setError('');
        setIsObfuscated(false);
    }, [mode]);

    const showToast = useCallback((message) => {
        setToastMessage(message);
        setTimeout(() => {
            setToastMessage('');
        }, 3000);
    }, []);

    const handleObfuscate = useCallback(() => {
        if (!input) {
            setError(`Please provide ${mode.toUpperCase()} code to obfuscate.`);
            return;
        }
        if (!key) {
            setError('A secret key is required to obfuscate.');
            return;
        }

        setError('');
        const contentToObfuscate = MAGIC_STRING + input;
        const obfuscatedContent = obfuscate(contentToObfuscate, key);
        const keyAsCharCodes = '[' + key.split('').map(c => c.charCodeAt(0)).join(',') + ']';

        let finalOutput = '';

        if (mode === 'html') {
            const pageTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Protected Content</title>
</head>
<body>
    <noscript>You need to enable JavaScript to view this content.</noscript>
    <script>
        const secretKeyChars = ` + keyAsCharCodes + `;
        const obfuscatedContent = '` + obfuscatedContent + `';
        const MAGIC_STRING = "` + MAGIC_STRING + `";

        const deobfuscate = (text, keyChars) => {
            if (!text || !keyChars || keyChars.length === 0) return '';
            const key = String.fromCharCode(...keyChars);
            try {
                const charCodes = text.split(',').map(code => parseInt(code, 10));
                let decrypted = '';
                for (let i = 0; i < charCodes.length; i++) {
                    decrypted += String.fromCharCode(charCodes[i] ^ key.charCodeAt(i % key.length));
                }
                if (decrypted.startsWith(MAGIC_STRING)) {
                    return decrypted.substring(MAGIC_STRING.length);
                }
                return "<div>Error: Content could not be displayed. Invalid key.</div>";
            } catch (e) {
                console.error("Failed to de-obfuscate content:", e);
                return "<div>Error: Could not display content.</div>";
            }
        };
        
        document.write(deobfuscate(obfuscatedContent, secretKeyChars));
    </script>
</body>
</html>`;
            finalOutput = pageTemplate.trim();
        } else { // PHP mode
            const phpTemplate = `<?php

$secretKeyChars = ` + keyAsCharCodes + `;
$obfuscatedContent = '` + obfuscatedContent + `';
$magicString = "` + MAGIC_STRING + `";

function deobfuscate($text, $keyChars) {
    if (empty($text) || empty($keyChars)) {
        return '';
    }
    
    $key = implode(array_map('chr', $keyChars));
    
    $charCodes = explode(',', $text);
    $decrypted = '';
    
    for ($i = 0; $i < count($charCodes); $i++) {
        $decrypted .= chr($charCodes[$i] ^ ord($key[$i % strlen($key)]));
    }
    
    if (strpos($decrypted, $GLOBALS['magicString']) === 0) {
        return substr($decrypted, strlen($GLOBALS['magicString']));
    }
    
    return 'die("Error: Invalid key.");';
}

$decryptedCode = deobfuscate($obfuscatedContent, $secretKeyChars);

// Be cautious with eval. This assumes the decrypted code is safe.
eval('?>' . $decryptedCode);

?>`;
            finalOutput = phpTemplate.trim();
        }
        
        setOutput(finalOutput);
        setIsObfuscated(true);
        showToast('Obfuscation successful!');
    }, [input, key, mode, showToast]);
    
    const handleDeobfuscate = useCallback(() => {
        if (!input) {
            setError('Please provide code to de-obfuscate.');
            return;
        }
         if (!key) {
            setError('A secret key is required to de-obfuscate.');
            return;
        }

        let codeToDeobfuscate = '';
        // Regex for JS and PHP
        const jsRegex = /const obfuscatedContent = '([^']+)';/;
        const phpRegex = /\$obfuscatedContent = '([^']+)';/;
        
        const jsMatch = input.match(jsRegex);
        const phpMatch = input.match(phpRegex);

        if (jsMatch && jsMatch[1]) {
            codeToDeobfuscate = jsMatch[1];
        } else if (phpMatch && phpMatch[1]) {
             codeToDeobfuscate = phpMatch[1];
        } else {
            // Assume raw code if no template is found
            codeToDeobfuscate = input;
        }

        if (!codeToDeobfuscate.trim()) {
            setError('Input does not appear to be a protected file or valid obfuscated code.');
            setOutput('');
            setIsObfuscated(false);
            return;
        }

        try {
            setError('');
            const deobfuscated = deobfuscate(codeToDeobfuscate, key);
            
            if (deobfuscated.startsWith(MAGIC_STRING)) {
                setOutput(deobfuscated.substring(MAGIC_STRING.length));
                setIsObfuscated(false);
                showToast('De-obfuscation successful!');
            } else {
                setError('De-obfuscation failed: The secret key is incorrect.');
                setOutput('');
            }
        } catch (err) {
            setError('Failed to de-obfuscate content. The data may be corrupted. Error: ' + err.message);
            setOutput('');
        }
    }, [input, key, showToast]);

    const handleCopy = useCallback(() => {
        if (!output) return;
        navigator.clipboard.writeText(output);
        showToast('Copied to clipboard!');
    }, [output, showToast]);

    const handleClear = useCallback(() => {
        setOutput('');
        setError('');
        setIsObfuscated(false);
    }, []);

    const handleDownload = useCallback(() => {
        if (!output || !isObfuscated) return;

        const blob = new Blob([output], { type: uiStrings.downloadFileType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = uiStrings.downloadFileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Download started!');
    }, [output, isObfuscated, showToast, uiStrings]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-10">
                     <div className="flex justify-center mb-6">
                        <div className="bg-gray-800 p-1 rounded-lg flex space-x-1">
                            <button 
                                onClick={() => setMode('html')}
                                className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors duration-300 ${mode === 'html' ? 'bg-cyan-500 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                            >
                                HTML Protector
                            </button>
                            <button 
                                onClick={() => setMode('php')}
                                className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors duration-300 ${mode === 'php' ? 'bg-purple-500 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                            >
                                PHP Protector
                            </button>
                        </div>
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
                        {uiStrings.title}
                    </h1>
                    <p className="mt-4 text-lg text-gray-400">
                        {uiStrings.subtitle}
                    </p>
                </header>

                <main className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Input Area */}
                        <div>
                            <label htmlFor="input-area" className="block text-sm font-medium text-gray-300 mb-2">{uiStrings.inputLabel}</label>
                            <textarea
                                id="input-area"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={uiStrings.inputPlaceholder}
                                className="w-full h-80 bg-gray-800 border-2 border-gray-700 rounded-lg p-4 font-mono text-sm text-gray-100 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-300"
                            />
                        </div>

                        {/* Output Area */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="output-area" className="block text-sm font-medium text-gray-300">Output</label>
                                <div className="flex items-center gap-2">
                                    {isObfuscated && output && (
                                        <button
                                            onClick={handleDownload}
                                            className="flex items-center text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-1 px-3 rounded-md transition-all duration-300"
                                        >
                                            <DownloadIcon />
                                            <span className="ml-2">Download Page</span>
                                        </button>
                                    )}
                                    <button
                                        onClick={handleCopy}
                                        disabled={!output}
                                        className="flex items-center text-sm bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-gray-200 font-semibold py-1 px-3 rounded-md transition-all duration-300"
                                    >
                                        <ClipboardIcon />
                                        <span className="ml-2">Copy</span>
                                    </button>
                                </div>
                            </div>
                            <textarea
                                id="output-area"
                                value={output}
                                readOnly
                                placeholder="Result will appear here..."
                                className="w-full h-80 bg-gray-800 border-2 border-gray-700 rounded-lg p-4 font-mono text-sm text-gray-100 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 cursor-text"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                        <div className="max-w-md mx-auto mb-4">
                             <label htmlFor="secret-key" className="block text-sm font-medium text-gray-300 mb-2 text-center">Secret Key (Required)</label>
                             <input
                                id="secret-key"
                                type="password"
                                value={key}
                                onChange={(e) => setKey(e.target.value)}
                                placeholder="Enter your secret key..."
                                className="w-full bg-gray-700 border-2 border-gray-600 rounded-lg p-3 font-mono text-sm text-center text-gray-100 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-300"
                             />
                        </div>
                        {error && <p className="text-red-400 text-sm text-center mb-4">{error}</p>}
                        <div className="flex flex-wrap justify-center gap-4">
                            <button
                                onClick={handleObfuscate}
                                className="flex items-center justify-center w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                            >
                                <LockClosedIcon /> Obfuscate
                            </button>
                            <button
                                onClick={handleDeobfuscate}
                                className="flex items-center justify-center w-full sm:w-auto bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                            >
                                <KeyIcon /> De-obfuscate
                            </button>
                             <button
                                onClick={() => {
                                    setInput('');
                                    handleClear();
                                }}
                                className="w-full sm:w-auto bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                            >
                                Clear
                            </button>
                        </div>
                    </div>
                </main>
            </div>

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-5 right-5 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg">
                    {toastMessage}
                </div>
            )}
        </div>
    );
};

// --- Mount the App ---
const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);
root.render(<App />);