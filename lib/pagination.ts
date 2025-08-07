export const getOffsetLimit = (searchParams: URLSearchParams) => {
    const pageValue = parseInt(searchParams.get('page') || '1');
    const limitValue = Math.max(100, parseInt(searchParams.get('pageSize') || '10'));
    const offset = (pageValue - 1) * limitValue;
    return {
        offset,
        limit: limitValue,
    };
}