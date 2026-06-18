const fs = require('fs');
const path = require('path');

let sessionContext = {
    cwd: process.env.WORKSPACE_ROOT || '/home/christian/local/repos/CppKAI'
};

function normalizePath(targetPath) {
    if (!targetPath) return sessionContext.cwd;
    if (path.isAbsolute(targetPath)) return targetPath;
    return path.resolve(sessionContext.cwd, targetPath);
}

const fileTools = {
    getContext: () => sessionContext,
    
    setContext: (newCwd) => {
        if (fs.existsSync(newCwd) && fs.statSync(newCwd).isDirectory()) {
            sessionContext.cwd = path.resolve(newCwd);
            return true;
        }
        return false;
    },

    execute: async (toolName, args) => {
        switch (toolName) {
            case 'cd': {
                const targetDir = normalizePath(args.path);
                if (fileTools.setContext(targetDir)) {
                    return { status: 'success', currentDirectory: sessionContext.cwd };
                }
                return { status: 'error', message: `ENOENT: no such file or directory, stat '${targetDir}'` };
            }
            case 'read_file': {
                const fileTarget = normalizePath(args.path || args.fileName);
                try {
                    const content = fs.readFileSync(fileTarget, 'utf-8');
                    return { status: 'success', content };
                } catch (err) {
                    return { status: 'error', message: `ENOENT: no such file or directory, stat '${fileTarget}'` };
                }
            }
            case 'ls': {
                const scanDir = normalizePath(args.path);
                try {
                    const files = fs.readdirSync(scanDir);
                    return { status: 'success', files };
                } catch (err) {
                    return { status: 'error', message: `ENOENT: no such file or directory, stat '${scanDir}'` };
                }
            }
            default:
                return { status: 'error', message: `Unknown file tool: ${toolName}` };
        }
    }
};

module.exports = fileTools;
