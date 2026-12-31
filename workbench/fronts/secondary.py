"""Ground floors beyond the current south walk boundary."""

from model import key

if key == "lodge":
    from hisoca import views
elif key == "delivery":
    from iso import views
elif key == "offices":
    from hidaka import views
else:
    assert key == "arcade"
    from annex_rear import views
