from fastapi import Query

def get_filters(
    search: str = Query(None),
    start_date: str = Query(None),
    end_date: str = Query(None),
    region: str = Query(None),
    state: str = Query(None),
    city: str = Query(None),
    category: str = Query(None),
    subcategory: str = Query(None),
    status: str = Query(None)
) -> dict:
    """Dependency to extract common filter query parameters."""
    return {
        'search': search,
        'start_date': start_date,
        'end_date': end_date,
        'region': region,
        'state': state,
        'city': city,
        'category': category,
        'subcategory': subcategory,
        'status': status
    }
