/**
 * Async/Await + Callback helper utility.
 * Runs any async operation using async/await and invokes optional lifecycle callbacks
 * (onSuccess, onError, onFinally) cleanly without unhandled rejections.
 */
export async function runAsyncWithCallback(asyncTask, callbacks = {}) {
  const { onSuccess, onError, onFinally } = callbacks;
  try {
    const result = await asyncTask();
    if (typeof onSuccess === 'function') {
      onSuccess(result);
    }
    return result;
  } catch (error) {
    if (typeof onError === 'function') {
      onError(error);
    }
    return null;
  } finally {
    if (typeof onFinally === 'function') {
      onFinally();
    }
  }
}
