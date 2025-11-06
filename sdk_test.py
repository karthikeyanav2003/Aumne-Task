from event_sdk.api.events_api import EventsApi
from event_sdk import ApiClient

client = ApiClient(host="http://localhost:8000")
api = EventsApi(client)
events = api.get_events()
print("Events:", [e.name for e in events])