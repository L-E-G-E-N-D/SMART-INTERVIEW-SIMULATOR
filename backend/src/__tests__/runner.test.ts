import { RunnerService } from '../services/runner.service';

describe('RunnerService', () => {
  it('should execute javascript code and return stdout', async () => {
    const code = 'console.log("hello world")';
    const result = await RunnerService.execute('javascript', code);
    
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe('hello world');
  });

  it('should run test cases and return results', async () => {
    const code = 'console.log("4")';
    const tests = [
      { input: '', expectedOutput: '4' },
      { input: '', expectedOutput: '5' }
    ];
    
    const results = await RunnerService.runTests('javascript', code, tests);
    
    expect(results[0].passed).toBe(true);
    expect(results[1].passed).toBe(false);
  });

  it('should throw error for unsupported language', async () => {
    await expect(RunnerService.execute('cobol', 'display "hi"')).rejects.toThrow('Unsupported language: cobol');
  });
});
