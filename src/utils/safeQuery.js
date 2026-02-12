/**
 * Wraps a promise with a timeout. If the promise doesn't resolve
 * within the specified duration, it rejects with a TimeoutError.
 * 
 * @param {Promise} promise - The promise to wrap
 * @param {number} ms - Timeout in milliseconds (default: 10000)
 * @param {string} label - A label for logging which call timed out
 * @returns {Promise}
 */
export function withTimeout(promise, ms = 10000, label = 'Operation') {
    let timeoutId;
    const timeout = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
            reject(new Error(`[Timeout] ${label} timed out after ${ms}ms`));
        }, ms);
    });

    return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

/**
 * Safely executes a Supabase query with timeout and error handling.
 * Returns { data, error } — never throws.
 * 
 * @param {Function} queryFn - A function returning a Supabase query promise
 * @param {object} options
 * @param {any} options.fallback - The fallback value for data if the query fails
 * @param {number} options.timeout - Timeout in ms (default: 8000)
 * @param {string} options.label - Label for logging
 * @returns {Promise<{data: any, error: Error|null}>}
 */
// Simple concurrency limiter (Semaphore)
const MAX_CONCURRENT_REQUESTS = 6;
let activeRequests = 0;
const requestQueue = [];

const processQueue = () => {
    if (activeRequests >= MAX_CONCURRENT_REQUESTS || requestQueue.length === 0) return;

    activeRequests++;
    const { queryFn, resolve, reject, options } = requestQueue.shift();

    const { timeout = 30000, label = 'Query' } = options;

    (async () => {
        try {
            const result = await withTimeout(queryFn(), timeout, label);
            if (result.error) {
                console.warn(`[safeQuery] ${label} failed:`, result.error.message);
                resolve({ data: options.fallback, error: result.error });
            } else {
                resolve({ data: result.data ?? options.fallback, error: null });
            }
        } catch (error) {
            console.warn(`[safeQuery] ${label} exception:`, error.message);
            resolve({ data: options.fallback, error });
        } finally {
            activeRequests--;
            processQueue();
        }
    })();
};

/**
 * Safely executes a Supabase query with timeout, error handling, AND concurrency limiting.
 * Returns { data, error } — never throws.
 * 
 * @param {Function} queryFn - A function returning a Supabase query promise
 * @param {object} options
 * @param {any} options.fallback - The fallback value for data if the query fails
 * @param {number} options.timeout - Timeout in ms (default: 30000)
 * @param {string} options.label - Label for logging
 * @returns {Promise<{data: any, error: Error|null}>}
 */
export async function safeQuery(queryFn, { fallback = null, timeout = 30000, label = 'Query' } = {}) {
    return new Promise((resolve, reject) => {
        requestQueue.push({ queryFn, resolve, reject, options: { fallback, timeout, label } });
        processQueue();
    });
}
