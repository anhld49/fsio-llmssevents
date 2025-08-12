import asyncio
import multiprocessing
from e2b_code_interpreter import CodeInterpreter

TIMEOUT = 3


def _execute(code: str) -> dict:
    results = ""
    stdout = ""
    stderr = ""
    pngs = []
    with CodeInterpreter() as sandbox:
        try:
            execution = sandbox.notebook.exec_cell(code, timeout=TIMEOUT)
            pngs = [r.png for r in execution.results if r.png]
            results = "\n".join([r.text for r in execution.results])
            stdout = "\n".join([out for out in execution.logs.stdout])
            stderr = "\n".join([err for err in execution.logs.stderr])
            if execution.error:
                stderr = f"{execution.error.name}: {execution.error.value}"
        except TimeoutError:
            stderr = "Execution timed out."
        except Exception as e:
            stderr = f"Unexpected error: {e}"

    return {"results": results, "stdout": stdout, "stderr": stderr, "pngs": pngs}


async def exec_python(code: str) -> dict:
    loop = asyncio.get_running_loop()
    with multiprocessing.Pool(1) as pool:
        result = await loop.run_in_executor(None, pool.apply, _execute, (code,))
    return result
