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

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const processQueue = () => {
    if (activeRequests >= MAX_CONCURRENT_REQUESTS || requestQueue.length === 0) return;

    activeRequests++;
    const { queryFn, resolve, reject, options } = requestQueue.shift();

    const { timeout = 30000, retries = 1, label = 'Query' } = options;

    (async () => {
        let attempt = 0;
        let lastError = null;

        while (attempt <= retries) {
            try {
                // If it's a retry, wait a bit (exponential backoff: 1s, 2s, 4s...)
                if (attempt > 0) {
                    const delay = 1000 * Math.pow(2, attempt - 1);
                    console.log(`[safeQuery] Retrying ${label} (Attempt ${attempt + 1}/${retries + 1}) after ${delay}ms...`);
                    await sleep(delay);
                }

                const result = await withTimeout(queryFn(), timeout, label);

                if (result.error) {
                    lastError = result.error;
                    // Retry on error
                    console.warn(`[safeQuery] ${label} failed (Attempt ${attempt + 1}):`, result.error.message);
                } else {
                    resolve({ data: result.data ?? options.fallback, error: null });
                    return; // Success!
                }
            } catch (error) {
                lastError = error;
                console.warn(`[safeQuery] ${label} exception (Attempt ${attempt + 1}):`, error.message);
            }

            attempt++;
        }

        // If we exhausted retries
        console.error(`[safeQuery] ${label} failed after ${retries + 1} attempts.`);
        resolve({ data: options.fallback, error: lastError });

    })().finally(() => {
        activeRequests--;
        processQueue();
    });
};

/**
 * Safely executes a Supabase query with timeout, error handling, RETRIES, and concurrency limiting.
 * Returns { data, error } — never throws.
 * 
 * @param {Function} queryFn - A function returning a Supabase query promise
 * @param {object} options
 * @param {any} options.fallback - The fallback value for data if the query fails
 * @param {number} options.timeout - Timeout in ms (default: 30000)
 * @param {number} options.retries - Number of retries on failure (default: 1)
 * @param {string} options.label - Label for logging
 * @returns {Promise<{data: any, error: Error|null}>}
 */
export async function safeQuery(queryFn, { fallback = null, timeout = 30000, retries = 1, label = 'Query' } = {}) {
    return new Promise((resolve, reject) => {
        requestQueue.push({ queryFn, resolve, reject, options: { fallback, timeout, retries, label } });
        processQueue();
    });
}
