import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { fetchDailyEarnings } from '../../redux/slices/ordersSlice';

const SalesChart = () => {
  const [chartType, setChartType] = useState('bar');
  const [timeRange, setTimeRange] = useState('30');
  
  const dispatch = useDispatch();
  const { dailyEarnings, dailyEarningsLoading, dailyEarningsError } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchDailyEarnings({ days: timeRange }));
  }, [dispatch, timeRange]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Transform data for the chart
  const chartData = (dailyEarnings || []).map(item => ({
    date: formatDate(item.date),
    earnings: item.earnings,
    orders: item.orders,
    fullDate: item.date
  }));

  // Calculate total earnings for the period
  const totalEarnings = (dailyEarnings || []).reduce((sum, item) => sum + item.earnings, 0);
  const totalOrders = (dailyEarnings || []).reduce((sum, item) => sum + item.orders, 0);

  if (dailyEarningsLoading) {
    return (
      <div className="h-80 w-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 mx-auto bg-muted rounded-full animate-spin mb-2"></div>
          <p className="text-muted-foreground">Loading earnings data...</p>
        </div>
      </div>
    );
  }

  if (dailyEarningsError) {
    return (
      <div className="h-80 w-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-2">Error loading earnings data</p>
          <p className="text-sm text-muted-foreground">{dailyEarningsError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      {/* Chart Controls */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={chartType} onValueChange={setChartType}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bar">Bar Chart</SelectItem>
              <SelectItem value="line">Line Chart</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Total Earnings</p>
          <p className="text-lg font-semibold">{formatCurrency(totalEarnings)}</p>
          <p className="text-xs text-muted-foreground">{totalOrders} orders</p>
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height="100%">
        {chartType === 'bar' ? (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis 
              tickFormatter={formatCurrency}
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value, name) => [
                name === 'earnings' ? formatCurrency(value) : value,
                name === 'earnings' ? 'Earnings' : 'Orders'
              ]}
              labelFormatter={(label, payload) => {
                if (payload && payload[0]) {
                  return formatDate(payload[0].payload.fullDate);
                }
                return label;
              }}
            />
            <Bar dataKey="earnings" fill="#8884d8" />
          </BarChart>
        ) : (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis 
              tickFormatter={formatCurrency}
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              formatter={(value, name) => [
                name === 'earnings' ? formatCurrency(value) : value,
                name === 'earnings' ? 'Earnings' : 'Orders'
              ]}
              labelFormatter={(label, payload) => {
                if (payload && payload[0]) {
                  return formatDate(payload[0].payload.fullDate);
                }
                return label;
              }}
            />
            <Line 
              type="monotone" 
              dataKey="earnings" 
              stroke="#8884d8" 
              strokeWidth={2}
              dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default SalesChart;
