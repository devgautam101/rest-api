const { execSync } = require('child_process');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});
// made by gl


const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

async function runAIWorkflow() {
  try {
    // Step 1: Check staged files
    const stagedFiles = execSync('git diff --cached --name-only').toString().trim();
    if (!stagedFiles) {
      console.log('❌ No staged files found! Pehle `git add <files>` karein.');
      process.exit(0);
    }

    console.log('\n📁 Staged Files detected:');
    console.log(stagedFiles);

    // Step 2: Get Git Diff
    const gitDiff = execSync('git diff --cached').toString();

    console.log('\n🤖 Step 1/2: Local Qwen 2.5 7B AI Code Review chal raha hai...');
    
    const reviewPrompt = `
You are an expert Senior Code Reviewer. Analyze this Git Diff:
${gitDiff}

Task 1: Provide a concise code review (check for bugs, security, or bad practices). Keep it brief.
Task 2: Generate a single-line Conventional Commit message (e.g., feat(api): ..., fix(web): ..., refactor(mobile): ...).

Strictly output in this format:
REVIEW: <your short review here>
COMMIT: <conventional commit message here>
`;

    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5:7b',
        prompt: reviewPrompt,
        stream: false
      })
    });

    const data = await response.json();
    const output = data.response;

    // Parse AI Response
    console.log('\n==============================================');
    console.log('🔍 AI CODE REVIEW RESULTS:');
    console.log('==============================================');
    console.log(output);
    console.log('==============================================\n');

    // Extract Commit Message
    const commitMatch = output.match(/COMMIT:\s*(.*)/i);
    let suggestedCommit = commitMatch ? commitMatch[1].trim() : 'feat: update codebase';

    // Step 3: Ask user about commit
    const commitChoice = await askQuestion(`Commit karein is message ke sath? -> "${suggestedCommit}"\nOptions: (y)es / (n)o / (e)dit message: `);

    let finalCommitMsg = suggestedCommit;

    if (commitChoice.toLowerCase() === 'e') {
      finalCommitMsg = await askQuestion('Apna custom commit message likhein: ');
    } else if (commitChoice.toLowerCase() === 'n' || commitChoice.toLowerCase() !== 'y') {
      console.log('❌ Commit cancel kar diya gaya hai.');
      rl.close();
      return;
    }

    // Execute Git Commit
    execSync(`git commit -m "${finalCommitMsg}"`, { stdio: 'inherit' });
    console.log('✅ Code successfully commit ho gaya hai!');

    // Step 4: Ask user about push / deployment
    const pushChoice = await askQuestion('\n🚀 Kya main code GitHub par push kar doon taaki deployment (Coolify/Vercel/Actions) trigger ho jaye? (y/n): ');

    if (pushChoice.toLowerCase() === 'y') {
      const currentBranch = execSync('git branch --show-current').toString().trim();
      console.log(`📡 Pushing to origin ${currentBranch}...`);
      execSync(`git push origin ${currentBranch}`, { stdio: 'inherit' });
      console.log('🎉 Push successful! Cloud CI/CD pipeline trigger ho chuki hai.');
    } else {
      console.log('👍 Local commit ho gaya hai. Jab mann ho tab `git push` kar lena.');
    }

  } catch (err) {
    console.error('❌ Error aa gaya:', err.message);
  } finally {
    rl.close();
  }
}

runAIWorkflow();