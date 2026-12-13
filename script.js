const API = 'https://www.thecocktaildb.com/api/json/v1/1/search.php?s=';
const DETAIL_API = 'https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i='; // 추가

$('#searchBtn').on('click', async function () {
  const keyword = $('#searchInput').val().trim();

  // 아무것도 입력하지 않았다면? -> 검색어를 입력해주세요 출력
  if (keyword === '') {
    $('#result').text('검색어를 입력해주세요.');
    return;
  }

  // 로딩
  $('#result').text('칵테일로딩중');

  try {
    const res = await fetch(API + keyword);
    const data = await res.json();

    // 검색 결과가 없다면? -> (API는 결과가 없으면 null)
    if (data.drinks === null) {
      $('#result').text('검색 결과가 없습니다.');
      return;
    }

    // 카드 만들어서 화면에 붙이기
    $('#result').empty();
    data.drinks.forEach(function (drink) {
      const card = $('<div class="card"></div>');
      card.attr('data-id', drink.idDrink); // ★ 추가
      card.append('<img src="' + drink.strDrinkThumb + '" alt="' + drink.strDrink + '">');
      card.append('<h3>' + drink.strDrink + '</h3>');
      card.append('<p>' + drink.strCategory + '</p>');
      $('#result').append(card);
    });
  } catch (err) {
    // 요청 실패
    $('#result').text('불러오기에 실패했습니다.');
  }
});

// 추가: 카드를 누르면 상세 정보 팝업
$('#result').on('click', '.card', async function () {
  const id = $(this).data('id');
  $('#modalBody').text('칵테일로딩중');
  $('#modal').fadeIn();

  try {
    const res = await fetch(DETAIL_API + id);
    const data = await res.json();
    const d = data.drinks[0];

    // 재료는 strIngredient1~15로 따로 와서 비어있지 않은 것만 모음
    let ingredients = '';
    for (let i = 1; i <= 15; i++) {
      const name = d['strIngredient' + i];
      const measure = d['strMeasure' + i];
      if (name) {
        ingredients += '<li>' + name + (measure ? ' - ' + measure : '') + '</li>';
      }
    }

    $('#modalBody').html(
      '<h2>' + d.strDrink + '</h2>' +
      '<img src="' + d.strDrinkThumb + '" width="200">' +
      '<h4>재료</h4><ul>' + ingredients + '</ul>' +
      '<h4>만드는 법</h4><p>' + d.strInstructions + '</p>'
    );
  } catch (err) {
    $('#modalBody').text('불러오기에 실패했습니다.');
  }
});

// 추가: 닫기 버튼이나 바깥 어두운 곳을 누르면 팝업 닫기
$('#closeBtn, #modal').on('click', function (e) {
  if (e.target === this) {
    $('#modal').fadeOut();
  }
});