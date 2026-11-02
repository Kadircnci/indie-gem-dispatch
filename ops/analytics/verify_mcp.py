"""Read-only MCP connection check. Never prints credentials or writes to GA4."""
import asyncio,json,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
PROPERTY='561878498'
async def main():
 params=StdioServerParameters(command='/Users/jarvis/.local/bin/analytics-mcp',env={'GOOGLE_APPLICATION_CREDENTIALS':os.path.expanduser('~/.config/indie-gem-dispatch/google-analytics-reader.json'),'GOOGLE_CLOUD_PROJECT':'igd-analytics-20261102'})
 async with stdio_client(params) as (r,w):
  async with ClientSession(r,w) as session:
   await session.initialize();tools=await session.list_tools()
   assert all(t.annotations.read_only_hint for t in tools.tools)
   assert not any(t.name.startswith('create_') for t in tools.tools)
   print(json.dumps({'readonly_tools':[t.name for t in tools.tools]}))
   for name,args in [('get_account_summaries',{}),('get_property_details',{'property_id':PROPERTY}),('run_realtime_report',{'property_id':PROPERTY,'dimensions':['eventName'],'metrics':['eventCount']})]:
    result=await session.call_tool(name,args)
    if result.is_error: raise RuntimeError('Read-only MCP tool failed: '+name)
    print(json.dumps({'tool':name,'error':result.is_error,'result':[c.text for c in result.content if hasattr(c,'text')]}))
asyncio.run(main())
