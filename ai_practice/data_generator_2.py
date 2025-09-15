import sys, types, torch
from torch.serialization import add_safe_globals, safe_globals

# 추론 스크립트와 동일한 CNN_LSTM 정의를 가져왔다고 가정
from holistic_infer import CNN_LSTM  # 경로 맞게 조정

in_path  = "model/model.pt"
out_path = "model/model_state.pt"

# 셔임 + allowlist
shim_pkg = types.ModuleType('main_files')
shim_mod = types.ModuleType('main_files.model')
shim_mod.CNN_LSTM = CNN_LSTM
sys.modules['main_files'] = shim_pkg
sys.modules['main_files.model'] = shim_mod
add_safe_globals([CNN_LSTM])

# 1차: 가중치만 시도
try:
    with safe_globals([CNN_LSTM]):
        state = torch.load(in_path, map_location="cpu", weights_only=True)
except Exception:
    # 2차: 신뢰 파일 전제 하에 전체 언피클
    with safe_globals([CNN_LSTM]):
        state = torch.load(in_path, map_location="cpu", weights_only=False)
        if hasattr(state, "state_dict"):
            state = state.state_dict()

# state_dict 정규화
if isinstance(state, dict) and "state_dict" in state:
    state = state["state_dict"]
from collections import OrderedDict
if isinstance(state, dict) and any(k.startswith("module.") for k in state.keys()):
    state = OrderedDict((k.replace("module.", ""), v) for k, v in state.items())

torch.save(state, out_path)  # 순수 state_dict만 저장
print("saved pure state_dict ->", out_path)
