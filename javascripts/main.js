$(function() {
  var $form = $('#watermarkConfig'),
    $modeButtons = $('#modeSwitch button'),
    $wmMode = $('#wmMode'),
    $text = $('#text'),
    $textMode = $('#textModeFields'),
    $imageMode = $('#imageModeFields'),
    $baseDropzone = $('#baseDropzone'),
    $logoDropzone = $('#logoDropzone'),
    $baseFile = $('#baseFile'),
    $pathFile = $('#pathFile'),
    $canvas = $('#canvas'),
    $gravity = $('#gravity'),
    $gravityGrid = $('#gravityGrid'),
    $gravityHint = $('#gravityHint'),
    $opacity = $('#opacity'),
    $opacityValue = $('#opacityValue'),
    $tile = $('#tile'),
    $tileFields = $('#tileFields'),
    $tileAngle = $('#tileAngle'),
    $tileAngleValue = $('#tileAngleValue'),
    $baseMeta = $('#baseMeta'),
    $resultMeta = $('#resultMeta'),
    $downloadBtn = $('#downloadBtn'),
    gravityLabels = {
      nw: '左上角', n: '上中', ne: '右上角',
      w: '左中', c: '正中', e: '右中',
      sw: '左下角', s: '下中', se: '右下角'
    },
    localPathData = null,
    pathFilePending = false,
    localBaseData = null,
    baseFilePending = false,
    renderTimer = null,
    resultURL = null;

  function syncGravityUI() {
    var g = $gravity.val();
    $gravityGrid.find('button').removeClass('active').filter('[data-gravity="' + g + '"]').addClass('active');
    $gravityHint.text(gravityLabels[g] || '');
  }

  function updateReadouts() {
    var pct = Math.round(parseFloat($opacity.val()) * 100);
    $opacityValue.text(pct + '%');
    var angle = parseInt($tileAngle.val(), 10) || 0;
    $tileAngleValue.text((angle > 0 ? '+' : '') + angle + '°');
    $tileFields.toggle($tile.is(':checked'));
    $gravityGrid.toggleClass('disabled', $tile.is(':checked'));
    syncGravityUI();
  }

  function applyMode() {
    var textMode = $wmMode.val() === 'text';
    $textMode.toggle(textMode);
    $imageMode.toggle(!textMode);
    $modeButtons.removeClass('active').filter('[data-mode="' + $wmMode.val() + '"]').addClass('active');
  }

  function buildOptions() {
    var opts = {};
    $.each($form.serializeArray(), function(i, v) {
      var val = v.value;
      if (/^(textWidth|textSize|opacity|margin|tileAngle|outputWidth|outputHeight)$/.test(v.name) && val !== 'auto') {
        val = parseFloat(val);
      }
      opts[v.name] = val;
    });
    delete opts.wmMode;

    if ($wmMode.val() === 'text') {
      opts.text = $.trim($text.val()) || '© Watermark';
      delete opts.path;
    } else {
      opts.text = '';
      if (localPathData) opts.path = localPathData;
    }
    return opts;
  }

  function setResult(url) {
    resultURL = url;
    if (!$canvas.find('img').length) {
      $canvas.html('<img id="imageDemo" alt="水印预览">');
    }
    $canvas.find('img').attr('src', url);
    var ext = $('#outputType').val();
    var filename = 'watermarked.' + (ext === 'jpeg' ? 'jpg' : ext);
    $downloadBtn.attr({ href: url, download: filename }).attr('aria-disabled', 'false');
    var probe = new Image();
    probe.onload = function() {
      $resultMeta.text('输出 ' + probe.naturalWidth + ' × ' + probe.naturalHeight + ' px · ' + ext.toUpperCase());
    };
    probe.src = url;
  }

  function watermarkCreate() {
    var config = $.extend(
      {},
      {
        path: 'watermark.png',
        text: '',
        textWidth: 130,
        textSize: 13,
        textColor: 'white',
        textBg: 'rgba(0, 0, 0, 0.4)',
        gravity: 'se',
        opacity: 0.7,
        margin: 10,
        tile: false,
        tileAngle: 0,
        tileRowGap: null,
        outputWidth: 'auto',
        outputHeight: 'auto',
        outputType: 'jpeg',
        done: function(imgURL) {
          setResult(imgURL);
        },
        fail: function(imgURL) {
          resultURL = null;
          $downloadBtn.attr('aria-disabled', 'true').removeAttr('href');
          $canvas.html('<span class="error">图片加载失败：' + imgURL + '</span>');
          $resultMeta.text('请检查图片路径或跨域设置');
        }
      },
      buildOptions()
    );
    $('<img>', { src: localBaseData || 'images/1.png' }).watermark(config);
  }

  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(watermarkCreate, 100);
  }

  function readImageFile(file, callback) {
    var reader = new FileReader();
    reader.onload = function() {
      callback(reader.result);
    };
    reader.onerror = function() {
      alert('读取图片失败：' + file.name);
    };
    reader.readAsDataURL(file);
  }

  function setBaseFile(file) {
    if (!file || !/^image\//.test(file.type)) return;
    baseFilePending = true;
    readImageFile(file, function(dataURL) {
      localBaseData = dataURL;
      baseFilePending = false;
      $('#baseFileInfo').text(file.name);
      var probe = new Image();
      probe.onload = function() {
        $baseMeta.text(file.name + ' · ' + probe.naturalWidth + ' × ' + probe.naturalHeight);
      };
      probe.src = dataURL;
      watermarkCreate();
    });
  }

  function setLogoFile(file) {
    if (!file || !/^image\//.test(file.type)) return;
    pathFilePending = true;
    readImageFile(file, function(dataURL) {
      localPathData = dataURL;
      pathFilePending = false;
      $wmMode.val('image');
      applyMode();
      $('#pathFileInfo').text(file.name);
      watermarkCreate();
    });
  }

  function bindDropzone($zone, onFile) {
    $zone.on('click', function(e) {
      if (e.target.tagName !== 'INPUT') $zone.find('input[type="file"]').trigger('click');
    });
    $zone.on('dragover', function(e) {
      e.preventDefault();
      $zone.addClass('dragover');
    });
    $zone.on('dragleave', function() {
      $zone.removeClass('dragover');
    });
    $zone.on('drop', function(e) {
      e.preventDefault();
      $zone.removeClass('dragover');
      var file = e.originalEvent.dataTransfer.files[0];
      if (file) onFile(file);
    });
  }

  bindDropzone($baseDropzone, setBaseFile);
  bindDropzone($logoDropzone, setLogoFile);

  $baseFile.on('change', function() {
    var file = this.files[0];
    if (file) setBaseFile(file);
  });

  $pathFile.on('change', function() {
    var file = this.files[0];
    if (file) setLogoFile(file);
  });

  $canvas.on('dragover', function(e) {
    e.preventDefault();
    $canvas.addClass('dragover');
  });
  $canvas.on('dragleave', function() {
    $canvas.removeClass('dragover');
  });
  $canvas.on('drop', function(e) {
    e.preventDefault();
    $canvas.removeClass('dragover');
    var file = e.originalEvent.dataTransfer.files[0];
    if (file) setBaseFile(file);
  });

  $modeButtons.on('click', function() {
    $wmMode.val($(this).data('mode'));
    applyMode();
    watermarkCreate();
  });

  $gravityGrid.on('click', 'button', function() {
    $gravity.val($(this).data('gravity'));
    updateReadouts();
    watermarkCreate();
  });

  $form.on('input change', 'input[type="text"], input[type="number"], input[type="range"], input[type="checkbox"], select', function() {
    updateReadouts();
    scheduleRender();
  });

  $('#resetBtn').on('click', function() {
    $form[0].reset();
    localPathData = null;
    pathFilePending = false;
    localBaseData = null;
    baseFilePending = false;
    $pathFile.val('');
    $baseFile.val('');
    $('#pathFileInfo').text('或填写下方路径 / URL');
    $('#baseFileInfo').text('当前：示例图片');
    $baseMeta.text('示例底图 · 603 × 378');
    $canvas.html('<img id="imageDemo" src="images/1.png" alt="水印预览">');
    $downloadBtn.attr('aria-disabled', 'true').removeAttr('href');
    $wmMode.val('text');
    applyMode();
    updateReadouts();
    watermarkCreate();
  });

  $downloadBtn.on('click', function(e) {
    if (!resultURL) e.preventDefault();
  });

  $baseMeta.text('示例底图 · 603 × 378');
  applyMode();
  updateReadouts();
  watermarkCreate();
});
