#!/usr/bin/env bash
# Kanopi Kita Frontend Service Manager
# Manages Next.js Web Dashboard on Port 3001

FRONTEND_DIR="/root/kanopi/kanopi-apps/frontend"
PID_FILE="$FRONTEND_DIR/service.pid"
LOG_FILE="$FRONTEND_DIR/service.log"
PORT=3001

cd "$FRONTEND_DIR" || exit 1

case "$1" in
  start)
    CURRENT_PID=$(fuser $PORT/tcp 2>/dev/null | tr -d ' ')
    if [ -n "$CURRENT_PID" ]; then
      echo "$CURRENT_PID" > "$PID_FILE"
      echo "Frontend service is already running on port $PORT (PID: $CURRENT_PID)"
      exit 0
    fi
    echo "Starting Kanopi Kita Frontend service on port $PORT..."
    nohup ./node_modules/.bin/next start -p $PORT -H 0.0.0.0 > "$LOG_FILE" 2>&1 &
    sleep 3
    CURRENT_PID=$(fuser $PORT/tcp 2>/dev/null | tr -d ' ')
    if [ -n "$CURRENT_PID" ]; then
      echo "$CURRENT_PID" > "$PID_FILE"
      echo "Frontend service started successfully on http://0.0.0.0:$PORT (PID: $CURRENT_PID)"
    else
      echo "Failed to start frontend service. Check logs at $LOG_FILE"
      exit 1
    fi
    ;;

  stop)
    echo "Stopping Frontend service on port $PORT..."
    fuser -k $PORT/tcp 2>/dev/null
    pkill -f "next.*$PORT" 2>/dev/null
    pkill -f "next-server" 2>/dev/null
    rm -f "$PID_FILE"
    echo "Frontend service stopped."
    ;;

  status)
    CURRENT_PID=$(fuser $PORT/tcp 2>/dev/null | tr -d ' ')
    if [ -n "$CURRENT_PID" ]; then
      echo "$CURRENT_PID" > "$PID_FILE"
      echo "Frontend service is RUNNING on port $PORT (PID: $CURRENT_PID)"
    else
      echo "Frontend service is STOPPED."
    fi
    ;;

  restart)
    $0 stop
    sleep 2
    $0 start
    ;;

  logs)
    tail -n 50 -f "$LOG_FILE"
    ;;

  *)
    echo "Usage: $0 {start|stop|restart|status|logs}"
    exit 1
    ;;
esac
