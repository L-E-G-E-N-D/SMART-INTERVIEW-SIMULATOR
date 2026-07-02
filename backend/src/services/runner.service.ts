export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  time?: number;
  memory?: number;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export class RunnerService {
  private static LANGUAGES = ['javascript', 'python', 'java', 'cpp'];

  static async execute(language: string, code: string, stdin?: string): Promise<ExecutionResult> {
    if (!this.LANGUAGES.includes(language)) {
      throw new Error(`Unsupported language: ${language}`);
    }

    // SIMULATION LOGIC - In production, this would call a Docker-based sandbox or Judge0 API
    console.log(`[RunnerService] Executing ${language} code...`);
    
    // Simulate simple stdout for common patterns
    let stdout = '';
    if (code.includes('console.log') || code.includes('print')) {
        const matches = code.match(/(?:console\.log|print)\(['"](.+?)['"]\)/);
        stdout = matches ? matches[1] : 'Execution successful';
    } else {
        stdout = 'Program finished with no output';
    }

    return {
      stdout: stdout,
      stderr: '',
      exitCode: 0,
      time: Math.random() * 100,
      memory: Math.random() * 50
    };
  }

  static async runTests(language: string, code: string, tests: TestCase[]) {
    const results = [];
    for (const test of tests) {
      const result = await this.execute(language, code, test.input);
      results.push({
        ...result,
        passed: result.stdout.trim() === test.expectedOutput.trim(),
        input: test.input,
        expected: test.expectedOutput
      });
    }
    return results;
  }
}
