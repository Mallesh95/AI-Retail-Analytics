from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse
import io
import pandas as pd
from app.repositories.csv_repository import csv_repo
from app.services.filter_utils import FilterUtils

router = APIRouter()

@router.get("/options")
async def get_filter_options():
    """Returns valid hierarchical filter options based on the dataset."""
    df = csv_repo.get_dataframe()
    if df is None or df.empty:
        return {"regions": {}, "categories": {}, "statuses": []}
        
    # Build Region -> State -> City
    regions = {}
    for region, reg_df in df.groupby('Region'):
        states = {}
        for state, state_df in reg_df.groupby('State'):
            cities = sorted(state_df['City'].dropna().unique().tolist())
            states[state] = cities
        regions[region] = states
        
    # Build Category -> SubCategory
    categories = {}
    for cat, cat_df in df.groupby('Category'):
        subcats = sorted(cat_df['SubCategory'].dropna().unique().tolist())
        categories[cat] = subcats
        
    statuses = sorted(df['Order_Status'].dropna().unique().tolist())
    
    return {
        "regions": regions,
        "categories": categories,
        "statuses": statuses
    }

@router.get("/export")
async def export_data(
    search: str = Query(None),
    start_date: str = Query(None),
    end_date: str = Query(None),
    region: str = Query(None),
    state: str = Query(None),
    city: str = Query(None),
    category: str = Query(None),
    subcategory: str = Query(None),
    status: str = Query(None)
):
    """Exports the filtered dataset as a CSV file."""
    filters = {
        'search': search, 'start_date': start_date, 'end_date': end_date,
        'region': region, 'state': state, 'city': city,
        'category': category, 'subcategory': subcategory, 'status': status
    }
    df = csv_repo.get_dataframe()
    if df is not None and not df.empty:
        df = FilterUtils.apply_filters(df, filters)
    else:
        df = pd.DataFrame()
        
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    stream.seek(0)
    
    response = StreamingResponse(stream, media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=filtered_export.csv"
    return response
